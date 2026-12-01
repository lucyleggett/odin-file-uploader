const prisma = require("../lib/prisma.js");

exports.addFile = async ({
  id,
  name,
  storageKey,
  url,
  userId,
  sizeBytes,
  resourceType,
  fileType,
  type,
  folderId,
}) => {
  return await prisma.file.create({
    data: {
      id,
      name,
      storageKey,
      url,
      userId,
      sizeBytes,
      resourceType,
      fileType,
      type,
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

exports.deleteFile = (fileId, userId) =>
  prisma.$transaction(async (tx) => {
    const file = await tx.file.findUnique({
      where: {
        id: fileId,
        userId,
      },
    });

    const result = await tx.file.deleteMany({
      where: {
        id: fileId,
        userId,
      },
    });

    return {
      deleted: result.count > 0,
      storageKey: file.storageKey,
      resourceType: file.resourceType,
    };
  });

exports.findFile = async (fileId, userId) =>
  await prisma.file.findUnique({
    where: {
      id: fileId,
      userId,
    },
  });
