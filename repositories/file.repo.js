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

exports.updateFileName = async (fileId, userId, name) => {
  const result = await prisma.file.updateMany({
    where: { id: fileId, userId },
    data: { name },
  });
  return result.count > 0;
};

exports.deleteFile = async (fileId, userId) => {
  const result = await prisma.file.deleteMany({
    where: {
      id: fileId,
      userId,
    },
  });
  return result.count > 0;
};
