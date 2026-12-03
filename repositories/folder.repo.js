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

exports.findFolderByParent = ({ userId, parentId, name }) =>
  prisma.folder.findFirst({ where: { userId, parentId, name } });

async function getDescendantFolderIds(tx, rootId, userId) {
  const rows = await tx.$queryRaw`
    WITH RECURSIVE tree AS (
      SELECT "id" FROM "Folder"
      WHERE "id" = ${rootId} AND "userId" = ${userId}
      UNION ALL
      SELECT f."id" FROM "Folder" f
      JOIN tree t ON f."parentId" = t."id"
    )
    SELECT "id" FROM tree
  `;
  return rows.map((r) => r.id);
}

exports.deleteFolderTree = (folderId, userId) =>
  prisma.$transaction(async (tx) => {
    const folderIds = await getDescendantFolderIds(tx, folderId, userId);

    const files = await tx.file.findMany({
      where: { folderId: { in: folderIds }, userId },
      select: { storageKey: true },
    });

    const result = await tx.folder.deleteMany({
      where: { id: folderId, userId },
    });

    return {
      deleted: result.count > 0,
      storageKeys: files.map((f) => f.storageKey),
      resourceTypes: files.map((f) => f.resourceType),
    };
  });

exports.findFolderSummary = (id, userId) =>
  prisma.folder.findFirst({
    where: { id, userId },
    select: { id: true, name: true, parentId: true },
  });
