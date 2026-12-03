const fileRepo = require("../repositories/file.repo");
const folderRepo = require("../repositories/folder.repo");
const { matchedData, body, validationResult } = require("express-validator");
const storage = require("../lib/storage");

const resourceTypeOf = (mimetype) =>
  mimetype.startsWith("image/")
    ? "image"
    : mimetype.startsWith("video/")
      ? "video"
      : "raw";

const cleanSegments = (relativePath = "") => {
  const segments = relativePath.split("/").filter(Boolean);
  if (segments.length > 10) throw new Error("Path too deep");
  for (const s of segments) {
    if (s === "." || s === ".." || s.length > 100)
      throw new Error("Invalid path");
  }
  return segments;
};

exports.uploadFiles = async (req, res) => {
  const files = req.files ?? [];
  const paths = [].concat(req.body.paths ?? []);

  if (paths.length !== files.length) {
    await Promise.all(
      files.map((f) =>
        storage.deleteRemote(f.filename, resourceTypeOf(f.mimetype)),
      ),
    );
    return res.status(400).json({ error: "Mismatched upload paths." });
  }

  const folderIds = new Map([["", req.folder?.id ?? null]]);
  const userId = req.user.id;

  const ensureFolder = async (segments) => {
    let key = "";
    let parentId = folderIds.get("");
    for (const name of segments) {
      key = key ? `${key}/${name}` : name;
      if (!folderIds.has(key)) {
        const existing = await folderRepo.findFolderByParent({
          userId,
          parentId,
          name,
        });
        const folder =
          existing ??
          (await folderRepo.createFolder({ userId, parentId, name }));
        folderIds.set(key, folder.id);
      }
      parentId = folderIds.get(key);
    }
    return parentId;
  };

  let saved = 0;

  for (const [i, file] of files.entries()) {
    const resourceType = resourceTypeOf(file.mimetype);
    try {
      const folderId = await ensureFolder(cleanSegments(paths[i]));
      await fileRepo.addFile({
        id: file.id,
        name: file.originalname,
        storageKey: file.filename,
        url: file.path,
        userId,
        sizeBytes: file.size,
        resourceType,
        fileType: file.mimetype.split("/").pop(),
        folderId,
      });
      saved++;
    } catch (error) {
      console.error(error);
      await storage.deleteRemote(file.filename, file.resourceType);
    }
  }

  const failed = files.length - saved;
  res
    .status(failed === 0 ? 201 : saved === 0 ? 502 : 207)
    .json({ saved, failed });
};

exports.updateFileName = async (req, res) => {
  const fileId = req.params.fileId;
  const name = (req.body.name ?? "").trim();

  if (!fileId || !name || name.length > 100) {
    return res.status(400).send("Invalid file name.");
  }

  const updated = await fileRepo.updateFileName(fileId, req.user.id, name);
  if (!updated) return res.status(404).send("File not found.");
};

exports.deleteFile = async (req, res) => {
  const { deleted, storageKey, resourceType } = await fileRepo.deleteFile(
    req.params.fileId,
    req.user.id,
  );
  if (!deleted) return res.status(404).send("File not found.");

  res.status(204).end();
  await storage.deleteRemote(storageKey, resourceType);
};
