const fileRepo = require("../repositories/file.repo");
const { matchedData, body, validationResult } = require("express-validator");
const storage = require("../lib/storage");

exports.uploadFiles = async (req, res) => {
  const files = req.files ?? [];

  let saved = 0;

  for (const file of files) {
    try {
      await fileRepo.addFile({
        id: file.id,
        name: file.originalname,
        storageKey: file.filename,
        url: file.path,
        userId: req.user.id,
        sizeBytes: file.size,
        resourceType: file.mimetype.split("/")[0],
        fileType: file.mimetype.split("/").pop(),
        folderId: req.folder?.id ?? null,
      });
      saved++;
    } catch (err) {
      console.log(err);
      await storage.deleteRemote(file.filename, file.resourceType);
    }
  }

  const failed = files.length - saved;
  res
    .status(failed === 0 ? 201 : saved === 0 ? 502 : 207)
    .json({ saved, failed });
};

exports.updateFileName = async (req, res) => {
  const fileId = req.params.fileId;
  const name = (req.body.name ?? "").trim();

  if (!fileId || !name || name.length > 100) {
    return res.status(400).send("Invalid file name.");
  }

  const updated = await fileRepo.updateFileName(fileId, req.user.id, name);
  if (!updated) return res.status(404).send("File not found.");
};

exports.deleteFile = async (req, res) => {
  const { deleted, storageKey, resourceType } = await fileRepo.deleteFile(
    req.params.fileId,
    req.user.id,
  );
  if (!deleted) return res.status(404).send("File not found.");

  await storage.deleteRemote(storageKey.split("/").pop(), resourceType);
};
