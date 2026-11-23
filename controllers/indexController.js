const userRepo = require("../repositories/user.repo");
const fileRepo = require("../repositories/file.repo");
const { matchedData, body, validationResult } = require("express-validator");

exports.viewIndex = (req, res) => {
  res.render("index", {
    message: "",
    errors: {},
  });
};

const validateFiles = [
  body("name").trim().notEmpty().withMessage("Name is required."),
  body("files").custom((value, { req }) => {
    if (req.files.length < 1) {
      throw new Error("Please upload a file.");
    }
    return true;
  }),
];

exports.uploadFiles = [
  validateFiles,
  async (req, res) => {
    const valErrors = validationResult(req);

    if (!valErrors.isEmpty()) {
      return res.render(
        "index",
        {
          message: "",
          errors: valErrors.mapped(),
        },
        {
          message: req.body.message,
        },
      );
    }

    const { name } = matchedData(req);
    let errors = [];

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const data = {
          id: file.id,
          name,
          url: file.path,
          userId: req.user.id,
          sizeBytes: file.size,
          type: file.extension,
        };

        try {
          await fileRepo.addFile(data);
        } catch (error) {
          errors.push(error);
        }
      }
    }

    res.render("index", {
      message: errors.length === 0 ? "File uploaded successfully." : "",
      errors:
        errors.length > 0 ? { msg: "One or more files failed to save." } : {},
    });
  },
];
