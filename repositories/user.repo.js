const prisma = require("../lib/prisma.js");

const findUserById = async (id) =>
  await prisma.user.findUnique({
    where: { id: id },
  });

const findUserByUsername = async (username) =>
  await prisma.user.findUnique({
    where: { username: username },
  });

const createUser = async ({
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

module.exports = {
  findUserById,
  findUserByUsername,
  createUser,
};
