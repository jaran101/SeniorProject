-- CreateTable
CREATE TABLE `certificates` (
    `Certificate_Id` INTEGER NOT NULL AUTO_INCREMENT,
    `Users_Id` INTEGER NOT NULL,
    `Certificate_Name` VARCHAR(191) NOT NULL,
    `Organization` VARCHAR(191) NULL,
    `Certificate_Image` VARCHAR(191) NOT NULL,
    `Issue_Date` DATETIME(3) NULL,
    `Created_At` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `Updated_At` DATETIME(3) NOT NULL,

    PRIMARY KEY (`Certificate_Id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `certificates` ADD CONSTRAINT `certificates_Users_Id_fkey` FOREIGN KEY (`Users_Id`) REFERENCES `users`(`Users_Id`) ON DELETE CASCADE ON UPDATE CASCADE;
