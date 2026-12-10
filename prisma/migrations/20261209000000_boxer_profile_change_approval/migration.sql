ALTER TABLE `boxer`
  ADD COLUMN `profileEditCount` INTEGER NOT NULL DEFAULT 0;

CREATE TABLE `boxer_profile_change_request` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `boxerId` INTEGER NOT NULL,
  `pendingBoxerId` INTEGER NULL,
  `name` VARCHAR(191) NOT NULL,
  `dob` DATETIME(3) NULL,
  `weight` VARCHAR(191) NULL,
  `ageGroup` VARCHAR(191) NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'PENDING',
  `rejectionReason` TEXT NULL,
  `requestedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `reviewedAt` DATETIME(3) NULL,
  `reviewedBy` INTEGER NULL,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `boxer_profile_change_request_pendingBoxerId_key` (`pendingBoxerId`),
  INDEX `boxer_profile_change_request_boxerId_idx` (`boxerId`),
  INDEX `boxer_profile_change_request_status_requestedAt_idx` (`status`, `requestedAt`),
  CONSTRAINT `boxer_profile_change_request_boxerId_fkey`
    FOREIGN KEY (`boxerId`) REFERENCES `boxer` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
