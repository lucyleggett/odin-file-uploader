const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const multer = require("multer");

const UPLOAD_ROOT = path.resolve(process.env.LOCAL_PATH);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(
      UPLOAD_ROOT,
      String(req.user.id),
      String(req.folder?.id ?? "root"),
    );

    if (!dir.startsWith(UPLOAD_ROOT + path.sep)) {
      return cb(new Error("Invalid upload path"));
    }

    fs.mkdir(dir, { recursive: true }, (err) => cb(err, dir));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const baseName = path.basename(file.originalname, ext);
    const fileId = crypto.randomUUID();

    file.id = fileId;
    file.extension = ext;

    cb(null, `${baseName}-${fileId}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: function (req) {
    return { fileSize: req.user.maxUploadSizeBytes };
  },
});

module.exports = upload;
