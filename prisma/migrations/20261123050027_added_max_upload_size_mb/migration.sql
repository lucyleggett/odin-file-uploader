/*
  Warnings:

  - You are about to drop the column `size_mb` on the `File` table. All the data in the column will be lost.
  - You are about to drop the column `first_name` on the `User` table. All the data in the column will be lost.
  - Added the required column `sizeMb` to the `File` table without a default value. This is not possible if the table is not empty.
  - Added the required column `firstName` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `maxUploadSizeMb` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "File" DROP COLUMN "size_mb",
ADD COLUMN     "sizeMb" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "User" DROP COLUMN "first_name",
ADD COLUMN     "firstName" TEXT NOT NULL,
ADD COLUMN     "maxUploadSizeMb" INTEGER NOT NULL;
