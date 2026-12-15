CREATE TABLE `KalenderAkademik` (
    `id` VARCHAR(191) NOT NULL,
    `judul` VARCHAR(191) NOT NULL,
    `jenis` VARCHAR(191) NOT NULL,
    `deskripsi` TEXT NULL,
    `mulaiPada` DATETIME(3) NOT NULL,
    `selesaiPada` DATETIME(3) NULL,
    `creatorId` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `KalenderAkademik_mulaiPada_idx`(`mulaiPada`),
    INDEX `KalenderAkademik_creatorId_idx`(`creatorId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `KalenderAkademik`
ADD CONSTRAINT `KalenderAkademik_creatorId_fkey`
FOREIGN KEY (`creatorId`) REFERENCES `User`(`id`)
ON DELETE RESTRICT ON UPDATE CASCADE;
