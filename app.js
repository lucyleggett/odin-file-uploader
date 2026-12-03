require("dotenv").config();
require("./config/passport.config");
const multer = require("multer");

const express = require("express");
const expressSession = require("express-session");
const prisma = require("./lib/prisma.js");
const { PrismaSessionStore } = require("@quixo3/prisma-session-store");
const path = require("node:path");
const passport = require("passport");

const { authRouter } = require("./routes/authRouter");
const indexRouter = require("./routes/indexRouter");
const filesRouter = require("./routes/filesRouter");
const foldersRouter = require("./routes/foldersRouter");

const app = express();

app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.set("view engine", "ejs");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  expressSession({
    cookie: {
      maxAge: 7 * 24 * 60 * 60 * 1000, // ms
    },
    secret: process.env.SESSION_SECRET,
    resave: true,
    saveUninitialized: true,
    store: new PrismaSessionStore(prisma, {
      checkPeriod: 2 * 60 * 1000, //ms
      dbRecordIdIsSessionId: true,
      dbRecordIdFunction: undefined,
    }),
  }),
);
app.use(passport.session());

app.use((req, res, next) => {
  res.locals.user = req.user;
  next();
});

app.use("/", authRouter);
app.use("/", indexRouter);
app.use("/files", filesRouter);
app.use("/folders", foldersRouter);

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ error: "File is too large." });
    }
    return res.status(400).json({ error: err.message });
  }

  if (err && typeof err.http_code === "number") {
    console.error("Cloudinary upload failed:", err);
    return res.status(502).json({ error: "Upload to storage failed." });
  }

  console.error(err);
  const status = err.statusCode || 500;
  res.status(status).json({
    error: status < 500 ? err.message : "Something went wrong.",
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
