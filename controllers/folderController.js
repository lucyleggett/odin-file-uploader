const folderRepo = require("../repositories/folder.repo");
const { matchedData, body, validationResult } = require("express-validator");
const indexController = require("./indexController");
const storage = require("../lib/storage");

exports.loadFolder = async (req, res, next) => {
  const { folderId } = req.params;

  if (folderId === "root") {
    req.folder = null;
    return next();
  }

  const id = Number(folderId);
  if (!Number.isInteger(id)) {
    return res.status(400).send("Invalid folder.");
  }

  const folder = await folderRepo.findFolder({
    folderId: id,
    userId: req.user.id,
  });
  if (!folder) return res.status(404).send("Folder not found.");

  req.folder = folder;
  next();
};

exports.createNewFolder = async (req, res) => {
  await folderRepo.createFolder({
    name: "Untitled",
    userId: req.user.id,
    parentId: req.folder?.id ?? null,
  });

  res.redirect(req.folder ? `/folders/${req.folder.id}` : "/folders/root");
};

exports.updateFolderName = async (req, res) => {
  const name = (req.body.name ?? "").trim();

  await folderRepo.updateFolderName({
    folderId: req.folder.id,
    userId: req.user.id,
    name,
  });

  const filePath = await exports.getFilePath(req.folder, req.user.id);
  req.filePath = filePath;

  res.status(204).end();
};

exports.openFolder = async (req, res) => {
  if (req.folder === null) {
    return indexController.viewIndex(req, res);
  }

  const filePath = await exports.getFilePath(req.folder, req.user.id);

  indexController.renderIndex(req, res, {
    contents: { folders: req.folder.folders, files: req.folder.files },
    folder: req.folder,
    filePath,
  });
};

exports.deleteFolder = async (req, res) => {
  if (!req.folder) return res.status(400).send("Cannot delete root.");

  const { deleted, storageKeys, resourceTypes } =
    await folderRepo.deleteFolderTree(req.folder.id, req.user.id);
  if (!deleted) return res.status(404).end();

  res.status(204).end();
  storageKeys.map(async (storageKey, i) => {
    await storage.deleteRemote(storageKey, resourceTypes[i]);
  });
};

exports.getFilePath = async (folder, userId) => {
  if (!folder) return [];

  const crumbs = [{ id: folder.id, name: folder.name }];
  let parentId = folder.parentId;

  while (parentId) {
    const parent = await folderRepo.findFolderSummary(parentId, userId);
    if (!parent) break;

    crumbs.push({ id: parent.id, name: parent.name });
    parentId = parent.parentId;
  }

  return crumbs.reverse();
};
