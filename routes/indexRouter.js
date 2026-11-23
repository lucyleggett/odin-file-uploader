const { Router } = require("express");
const indexController = require("../controllers/indexController");
const indexRouter = Router();
const upload = require("../config/multer.config");

function ensureAuth(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.redirect("/login");
}

const uploadMiddleware = upload.array("files", 10);

indexRouter.get("/", indexController.viewIndex);
indexRouter.post(
  "/upload",
  ensureAuth,
  uploadMiddleware,
  indexController.uploadFiles,
);

module.exports = indexRouter;
