const prisma = require("../lib/prisma.js");

exports.getAllFolders = (userId) =>
  prisma.folder.findMany({
    where: { userId, parentId: null },
    include: { _count: { select: { files: true, folders: true } } },
    orderBy: { name: "asc" },
  });

exports.createFolder = ({ name, userId, parentId }) =>
  prisma.folder.create({ data: { name, userId, parentId } });

exports.updateFolderName = async ({ folderId, userId, name }) => {
  const result = await prisma.folder.updateMany({
    where: { id: folderId, userId },
    data: { name },
  });
  return result.count > 0;
};

exports.findFolder = ({ folderId, userId }) =>
  prisma.folder.findFirst({
    where: { userId, id: folderId },
    include: {
      files: true,
      folders: {
        include: { _count: { select: { files: true, folders: true } } },
        orderBy: { name: "asc" },
      },
    },
  });

exports.deleteFolder = async (folderId, userId) => {
  const result = await prisma.folder.deleteMany({
    where: {
      id: folderId,
      userId,
    },
  });
  return result.count > 0;
};
