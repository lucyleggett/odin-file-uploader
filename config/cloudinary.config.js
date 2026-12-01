require("dotenv").config();
const cloudinary = require("cloudinary").v2;
const pLimit = require("p-limit");

cloudinary.config({
  secure: true,
});

module.exports = cloudinary;
