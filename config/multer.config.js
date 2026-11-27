const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const multer = require("multer");

const UPLOAD_ROOT = path.resolve(process.env.LOCAL_PATH);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(UPLOAD_ROOT, String(req.user.id));

    if (!dir.startsWith(UPLOAD_ROOT + path.sep)) {
      return cb(new Error("Invalid upload path"));
    }

    fs.mkdir(dir, { recursive: true }, (err) => cb(err, dir));
  },
  filename: (req, file, cb) => {
    const ext = path
      .extname(file.originalname)
      .toLowerCase()
      .replace(/[^.a-z0-9]/g, "")
      .slice(0, 10);
    const fileId = crypto.randomUUID();

    file.id = fileId;
    file.extension = ext;
    file.storageKey = `${req.user.id}/${fileId}${ext}`;

    cb(null, `${fileId}${ext}`);
  },
});

const DEFAULT_MAX_BYTES = 10 * 1024 * 1024;

const uploadMiddleware = (req, res, next) => {
  const fileSize = Number(req.user.maxUploadSizeBytes) || DEFAULT_MAX_BYTES;

  multer({ storage, limits: { fileSize } }).array("files")(req, res, next);
};

module.exports = uploadMiddleware;
