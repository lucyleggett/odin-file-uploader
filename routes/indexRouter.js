const { Router } = require("express");
const indexController = require("../controllers/indexController");
const folderController = require("../controllers/folderController");
const fileController = require("../controllers/fileController");
const indexRouter = Router();
const uploadMiddleware = require("../config/multer.config");

function ensureAuth(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.redirect("/login");
}

indexRouter.get("/", ensureAuth, indexController.viewIndex);

indexRouter.post(
  "/folders/:folderId/upload",
  ensureAuth,
  folderController.loadFolder,
  uploadMiddleware,
  fileController.uploadFiles,
);

indexRouter.post(
  "/folders/:folderId/new-folder",
  ensureAuth,
  folderController.loadFolder,
  folderController.createNewFolder,
);

indexRouter.post(
  "/folders/:folderId/rename",
  ensureAuth,
  folderController.loadFolder,
  folderController.updateFolderName,
);

indexRouter.post(
  "/folders/:folderId/delete",
  ensureAuth,
  folderController.loadFolder,
  folderController.deleteFolder,
);

indexRouter.get(
  "/folders/:folderId",
  ensureAuth,
  folderController.loadFolder,
  folderController.openFolder,
);

indexRouter.post(
  "/files/:fileId/rename",
  ensureAuth,
  fileController.updateFileName,
);

indexRouter.post(
  "/files/:fileId/delete",
  ensureAuth,
  fileController.deleteFile,
);

indexRouter.get(
  "/files/:fileId/download",
  ensureAuth,
  fileController.downloadFile,
);

module.exports = indexRouter;
