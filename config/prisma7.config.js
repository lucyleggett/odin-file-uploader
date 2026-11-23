const path = require("node:path");
const dotenv = require("dotenv");
const { defineConfig, env } = require("prisma/config");

const rootDir = path.resolve(__dirname, "..");

dotenv.config({ path: path.join(rootDir, ".env") });

module.exports = defineConfig({
  schema: path.join(rootDir, "prisma", "schema.prisma"),
  migrations: {
    path: path.join(rootDir, "prisma", "migrations"),
  },
  datasource: {
    url: env("DATABASE_URL"),
    directUrl: env("DIRECT_URL"),
  },
});
