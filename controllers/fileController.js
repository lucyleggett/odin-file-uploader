const fileRepo = require("../repositories/file.repo");
const { matchedData, body, validationResult } = require("express-validator");
const storage = require("../lib/storage");

const validateFiles = [
  body("files").custom((value, { req }) => {
    if (req.files.length < 1) {
      throw new Error("Please upload a file.");
    }
    return true;
  }),
];

exports.uploadFiles = [
  validateFiles,
  async (req, res) => {
    const files = req.files ?? [];

    const valErrors = validationResult(req);
    if (!valErrors.isEmpty() || files.length === 0) {
      return res.status(400).json({ error: "Error uploading file(s)." });
    }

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
  },
];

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
  const fileId = req.params.fileId;
  if (!fileId) return res.status(400).send("File not found.");

  const { deleted, storageKey } = await fileRepo.deleteFile(
    fileId,
    req.user.id,
  );
  if (!deleted) return res.status(404).end();

  res.status(204).end();
  await storage.deleteMany([storageKey]);
};

exports.downloadFile = async (req, res) => {
  const file = await fileRepo.findFile(req.params.fileId, req.user.id);
  if (!file) return res.status(404).send("File not found.");

  const fullPath = storage.resolveKey(file.storageKey);
  res.download(fullPath, file.name);
};
