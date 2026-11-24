const multer = require("multer");
const crypto = require("crypto");
const path = require("path");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, `${process.env.LOCAL_PATH}/${req.params.path}`);
  },
  filename: function (req, file, cb) {
    const fileId = crypto.randomUUID();
    file.id = fileId;

    const ext = path.extname(file.originalname);
    file.extension = ext;

    const baseName = path.basename(file.originalname, ext);

    cb(null, `${baseName}-${fileId}${ext}`);
  },
});

const upload = multer({
  storage: storage,
  limits: function (req) {
    return { fileSize: req.user.maxUploadSizeBytes };
  },
});

module.exports = upload;
