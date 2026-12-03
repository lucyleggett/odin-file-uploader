const { Router } = require("express");
const indexController = require("../controllers/indexController");
const folderController = require("../controllers/folderController");
const fileController = require("../controllers/fileController");
const foldersRouter = Router();
const uploadMiddleware = require("../config/multer.config");
const { ensureAuth } = require("./authRouter");

foldersRouter.get("/", ensureAuth, indexController.viewIndex);

foldersRouter.post(
  "/:folderId/upload",
  ensureAuth,
  folderController.loadFolder,
  uploadMiddleware,
  fileController.uploadFiles,
);

foldersRouter.post(
  "/:folderId/new-folder",
  ensureAuth,
  folderController.loadFolder,
  folderController.createNewFolder,
);

foldersRouter.post(
  "/:folderId/rename",
  ensureAuth,
  folderController.loadFolder,
  folderController.updateFolderName,
);

foldersRouter.post(
  "/:folderId/delete",
  ensureAuth,
  folderController.loadFolder,
  folderController.deleteFolder,
);

foldersRouter.get(
  "/:folderId",
  ensureAuth,
  folderController.loadFolder,
  folderController.openFolder,
);

module.exports = foldersRouter;
