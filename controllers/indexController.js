const userRepo = require("../repositories/user.repo");
const fileRepo = require("../repositories/file.repo");
const folderRepo = require("../repositories/folder.repo");
const { matchedData, body, validationResult } = require("express-validator");

exports.renderIndex = async (req, res) => {
  const folders = await folderRepo.getAllFolders(req.user.id);

  res.render("index", {
    message: "",
    errors: {},
    folders,
  });
};