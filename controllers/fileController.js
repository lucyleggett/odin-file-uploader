const fileRepo = require("../repositories/file.repo");
const { matchedData, body, validationResult } = require("express-validator");
const { renderIndex } = require("./indexController");
const { file } = require("../lib/prisma");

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

    try {
      const valErrors = validationResult(req);
      if (!valErrors.isEmpty() || files.length === 0) {
        await Promise.all(files.map((f) => fs.unlink(f.path).catch(() => {})));
        return res
          .status(400)
          .redirect(errors.length ? "/?error=upload" : "/?uploaded=1");
      }

      const { name } = matchedData(req);
      let failed = 0;

      for (const file of files) {
        try {
          await fileRepo.addFile({
            id: file.id,
            name: files.length === 1 && name ? name : file.originalname,
            url: file.path,
            userId: req.user.id,
            sizeBytes: file.size,
            type: file.extension,
            folderId: req.folder?.id ?? null,
          });
        } catch (err) {
          failed++;
          await fs.unlink(file.path).catch(() => {});
        }
      }

      res.redirect(failed ? "/?error=upload" : "/?uploaded=1");
    } catch (err) {
      next(err);
    }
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

  const isDeleted = await fileRepo.deleteFile(fileId, req.user.id);

  res.status(isDeleted ? 204 : 404).end();
};
