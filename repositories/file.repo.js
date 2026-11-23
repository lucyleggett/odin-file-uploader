const prisma = require("../lib/prisma.js");

exports.addFile = async ({ id, name, url, sizeBytes, type, userId }) => {
  return await prisma.file.create({
    data: {
      id,
      name,
      url,
      sizeBytes,
      type,
      userId,
    },
  });
};
