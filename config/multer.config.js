const multer = require("multer");
const crypto = require("crypto");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "/Users/lucy/Downloads/my-uploads");
  },
  filename: function (req, file, cb) {
    crypto.randomBytes(16, function (err, raw) {
      if (err) return cb(err);
      cb(null, file.fieldname + "-" + raw.toString("hex"));
    });
  },
});

const upload = multer({
  storage: storage,
  limits: function (req) {
    return { fileSize: req.user.maxUploadSizeMb };
  },
});

module.exports = upload;