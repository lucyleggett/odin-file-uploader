const prisma = require("../lib/prisma.js");

exports.getAllFolders = async (userId) =>
  await prisma.folder.findMany({
    where: { userId },
    include: { files: true },
  });

exports.createFolder = async (userId, path) =>
  await prisma.folder.create({
    data: {
      userId,
      url: path,
    },
  });

exports.updateFolderName = async (folderId, userId, name) => {
  const result = await prisma.folder.updateMany({
    where: { id: folderId, userId },
    data: { name },
  });
  return result.count > 0;
};

exports.findFolder = async (folderId, userId) => {
  const result = await prisma.folder.findFirst({
    where: { id: folderId, userId: req.user.id },
  });
  return result.count > 0;
};
