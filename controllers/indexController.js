const upload = require("../config/multer.config");
const userRepo = require("../repositories/user.repo");
const fileRepo = require("../repositories/file.repo");

exports.viewIndex = (req, res) => {
  res.render("index", {
    errors: {},
  });
};

const uploadMiddleware = upload.array("files", 10);

exports.uploadFiles = (req, res) => {
  uploadMiddleware(
    req,
    res,
    (err = {
      if(err) {
        return res.render("index", {
          errors: { msg: err.message || err },
        });
      },
    }),
  );

  let errors = [];

  req.files.forEach((file) => {
    const data = {
      name: file.name,
      url: file.url,
      userId: req.user.id,
      sizeMb: file.size / 1000000,
    };

    try {
      fileRepo.addFile(file.data);
    } catch (error) {
      errors.push(error);
    }
  });

  res.render("index", {
    errors: {},
  });
};
