const { Router } = require("express");
const indexController = require("../controllers/indexController");
const indexRouter = Router();
const { ensureAuth } = require("./authRouter");

indexRouter.get("/", ensureAuth, indexController.viewIndex);

module.exports = indexRouter;
