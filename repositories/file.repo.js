const prisma = require("../lib/prisma.js");

exports.addFile = async (data) => {
  const { name, url, userId, sizeMb } = data;

  return await prisma.file.create({
    data: {
      name,
      url,
      userId,
      sizeMb
    },
  });
};
