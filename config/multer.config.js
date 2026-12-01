const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("./cloudinary.config");

const DEFAULT_MAX_BYTES = 10 * 1024 * 1024;

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    const ext = path
      .extname(file.originalname)
      .toLowerCase()
      .replace(/[^.a-z0-9]/g, "")
      .slice(0, 10);

    const fileId = crypto.randomUUID();
    file.id = fileId;

    return {
      folder: `${req.user.id}`,
      public_id: `${file.id}`,
      resource_type: "auto",
    };
  },
});

const uploadMiddleware = (req, res, next) => {
  const fileSize = Number(req.user.maxUploadSizeBytes) || DEFAULT_MAX_BYTES;

  multer({ storage, limits: { fileSize } }).array("files", 10)(req, res, next);
};

module.exports = uploadMiddleware;
