/*
  Warnings:

  - You are about to drop the column `sizeMb` on the `File` table. All the data in the column will be lost.
  - You are about to drop the column `maxUploadSizeMb` on the `User` table. All the data in the column will be lost.
  - Added the required column `sizeBytes` to the `File` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "File" DROP COLUMN "sizeMb",
ADD COLUMN     "sizeBytes" INTEGER NOT NULL,
ADD COLUMN     "type" TEXT;

-- AlterTable
ALTER TABLE "User" DROP COLUMN "maxUploadSizeMb",
ADD COLUMN     "maxUploadSizeBytes" INTEGER NOT NULL DEFAULT 10000000;
