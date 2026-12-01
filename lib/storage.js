const cloudinary = require("../config/cloudinary.config");

exports.deleteRemote = async (publicId, resourceType = "image") => {
  try {
    const { result } = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
      invalidate: true,
    });

    return result === "ok" || result === "not found";
  } catch (error) {
    console.error(`Failed to delete ${publicId}:`, error);
    return false;
  }
};
