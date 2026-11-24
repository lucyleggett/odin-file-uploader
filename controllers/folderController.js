const folderRepo = require("../repositories/folder.repo");
const { matchedData, body, validationResult } = require("express-validator");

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

exports.loadFolder = async (req, res) => {
  const folderId = Number(req.params.folderId);
  if (!Number.isInteger(folderId))
    return res.status(400).send("Invalid folder.");

  const folder = folderRepo.findFolder(folderId, req.user.id);
  if (!folder) return res.status(404).send("Folder not found.");

  req.folder = folder;
};
