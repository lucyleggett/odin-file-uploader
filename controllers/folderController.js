const folderRepo = require("../repositories/folder.repo");
const { matchedData, body, validationResult } = require("express-validator");
const indexController = require("./indexController");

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

  const folder = await folderRepo.findFolder(id, req.user.id);
  if (!folder) return res.status(404).send("Folder not found.");

  req.folder = folder;
  next();
};

exports.createNewFolder = async (req, res) => {
  const path = "";
  await folderRepo.createFolder(req.user.id, path);
  res.redirect("/");
};

exports.updateFolderName = async (req, res) => {
  const folderId = Number(req.params.folderId);
  const name = (req.body.name ?? "").trim();

  if (!Number.isInteger(folderId) || !name || name.length > 100) {
    return res.status(400).send("Invalid folder name.");
  }

  const updated = await folderRepo.updateFolderName(
    folderId,
    req.user.id,
    name,
  );
  if (!updated) return res.status(404).send("Folder not found.");
  res.redirect("/");
};

exports.openFolder = async (req, res) => {
  const { folderId } = req.params;

  if (folderId === "root") {
    const [folders, files] = await Promise.all([
      folderRepo.getAllFolders(req.user.id),
      fileRepo.getRootFiles(req.user.id),
    ]);
    return indexController.renderIndex(req, res, {
      contents: [{ folders }, { files }],
    });
  }
  const id = Number(folderId);
  const folder = Number.isInteger(id)
    ? await folderRepo.findFolder(id, req.user.id)
    : null;

  if (!folder) {
    return indexController.renderIndex(req, res, {
      errors: { msg: "Folder not found." },
    });
  }

  indexController.renderIndex(req, res, {
    contents: [{ folders: [] }, { files: folder.files }],
  });
};
