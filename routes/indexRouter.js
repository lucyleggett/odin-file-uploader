const { Router } = require("express");
const indexController = require("../controllers/indexController");
const folderController = require("../controllers/folderController");
const fileController = require("../controllers/fileController");
const indexRouter = Router();
const upload = require("../config/multer.config");

function ensureAuth(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.redirect("/login");
}

const uploadMiddleware = upload.array("files", 10);

indexRouter.get("/", ensureAuth, indexController.viewIndex);

indexRouter.post(
  "/folders/:folderId/upload",
  ensureAuth,
  folderController.loadFolder,
  uploadMiddleware,
  fileController.uploadFiles,
);

indexRouter.post("/new-folder", ensureAuth, folderController.createNewFolder);

indexRouter.post(
  "/folders/:folderId/rename",
  ensureAuth,
  folderController.updateFolderName,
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

module.exports = indexRouter;
