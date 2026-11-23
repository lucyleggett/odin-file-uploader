const prisma = require("../lib/prisma.js");

const user = await prisma.user.create({
  data: {
    email: "lucy@example.com",
    files: {
      create: { title: "Hello World", name: "Example" },
    },
  },
});

console.log(user);
