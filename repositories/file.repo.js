const prisma = require("../lib/prisma.js");

exports.addFile = async ({
  id,
  name,
  url,
  sizeBytes,
  type,
  userId,
  folderId,
}) => {
  return await prisma.file.create({
    data: {
      id,
      name,
      url,
      sizeBytes,
      type,
      userId,
      folderId,
    },
  });
};

exports.getRootFiles = async (userId) => {
  return await prisma.file.findMany({
    where: { userId, folderId: null },
  });
};
