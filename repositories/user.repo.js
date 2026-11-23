const prisma = require("../lib/prisma.js");

exports.findUserById = async (id) =>
  await prisma.user.findUnique({
    where: { id: id },
  });

exports.findUserByUsername = async (username) =>
  await prisma.user.findUnique({
    where: { username: username },
  });

exports.createUser = async ({
  username,
  password,
  email,
  firstName,
  surname,
}) => {
  return await prisma.user.create({
    data: {
      username,
      password,
      firstName,
      surname,
      email,
    },
  });
};
