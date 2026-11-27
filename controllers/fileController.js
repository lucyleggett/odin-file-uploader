const fileRepo = require("../repositories/file.repo");
const { matchedData, body, validationResult } = require("express-validator");
const storage = require("../lib/storage");

const validateFiles = [
  body("name").trim().notEmpty().withMessage("Name is required."),
  body("files").custom((value, { req }) => {
    if (req.files.length < 1) {
      throw new Error("Please upload a file.");
    }
    return true;
  }),
];

exports.uploadFiles = [
  validateFiles,
  async (req, res, next) => {
    const files = req.files ?? [];

    const valErrors = validationResult(req);
    if (!valErrors.isEmpty() || files.length === 0) {
      await storage.removeInvalidUploads(files);
      return res.send("Error uploading file.");
    }

    const { name } = matchedData(req);
    let failed = 0;

    for (const file of files) {
      try {
        await fileRepo.addFile({
          id: file.id,
          name: files.length === 1 && name ? name : file.originalname,
          storageKey: file.storageKey,
          userId: req.user.id,
          sizeBytes: file.size,
          type: file.extension,
          folderId: req.folder?.id ?? null,
        });
      } catch (err) {
        console.log(err);
        failed++;
        await storage.removeInvalidUploads([file]);
      }
    }

    failed
      ? res.send("Error uploading file")
      : res.redirect(
          req.folder ? `/folders/${req.folder.id}` : "/folders/root",
        );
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

  console.log("Deleted:", deleted, "/n StorageKey:", storageKey);
  res.status(204).end();
  await storage.deleteMany([storageKey]);
};
