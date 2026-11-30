const fs = require("node:fs/promises");
const pipeline = require("node:stream/promises");
const path = require("node:path");

const UPLOAD_ROOT = path.resolve(process.env.LOCAL_PATH);

exports.resolveKey = (key) => {
  const full = path.resolve(UPLOAD_ROOT, key);
  if (!full.startsWith(UPLOAD_ROOT + path.sep)) {
    throw new Error(`Invalid storage key: ${key}`);
  }
  return full;
};

exports.deleteMany = async (keys) => {
  const results = await Promise.allSettled(
    keys.map((key) => fs.unlink(exports.resolveKey(key))),
  );

  results.forEach((result, i) => {
    if (result.status === "rejected" && result.reason.code !== "ENOENT") {
      console.error(`Failed to delete ${keys[i]}:`, result.reason);
    }
  });
};

exports.removeInvalidUploads = async (files) => {
  const results = await Promise.allSettled(
    files.map((file) => fs.unlink(file.path)),
  );

  results.forEach((result, i) => {
    if (result.status === "rejected" && result.reason.code !== "ENOENT") {
      console.error(`Failed to delete ${files[i]}:`, result.reason);
    }
  });
};
