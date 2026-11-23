const { Router } = require("express");
const indexController = require("../controllers/indexController");
const indexRouter = Router();

function ensureAuth(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.redirect("/login");
}

indexRouter.get("/", indexController.viewIndex);
indexRouter.post("/upload", ensureAuth, indexController.uploadFiles);

module.exports = indexRouter;
