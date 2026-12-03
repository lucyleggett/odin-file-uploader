const { Router } = require("express");
const fileController = require("../controllers/fileController");
const filesRouter = Router();
const { ensureAuth } = require("./authRouter");

filesRouter.post("/:fileId/rename", ensureAuth, fileController.updateFileName);

filesRouter.post("/:fileId/delete", ensureAuth, fileController.deleteFile);

module.exports = filesRouter;
