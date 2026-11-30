const fileRepo = require("../repositories/file.repo");
const folderRepo = require("../repositories/folder.repo");

exports.renderIndex = (
  req,
  res,
  {
    errors = {},
    contents = { files: [], folders: [] },
    folder = null,
    filePath = [],
  } = {},
) => {
  res.render("index", {
    errors,
    contents,
    folder,
    filePath,
  });
};

exports.viewIndex = async (req, res) => {
  const [folders, files] = await Promise.all([
    folderRepo.getAllFolders(req.user.id),
    fileRepo.getRootFiles(req.user.id),
  ]);

  exports.renderIndex(req, res, {
    contents: { folders, files },
  });
};
