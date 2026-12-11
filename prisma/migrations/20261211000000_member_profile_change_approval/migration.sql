ALTER TABLE `academy`
  ADD COLUMN `profileEditCount` INTEGER NOT NULL DEFAULT 0;

ALTER TABLE `coach`
  ADD COLUMN `profileEditCount` INTEGER NOT NULL DEFAULT 0;

ALTER TABLE `referee_judge`
  ADD COLUMN `profileEditCount` INTEGER NOT NULL DEFAULT 0;

CREATE TABLE `member_profile_change_request` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `userId` INTEGER NOT NULL,
  `pendingUserId` INTEGER NULL,
  `role` VARCHAR(191) NOT NULL,
  `requestedData` JSON NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'PENDING',
  `rejectionReason` TEXT NULL,
  `requestedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `reviewedAt` DATETIME(3) NULL,
  `reviewedBy` INTEGER NULL,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `MemberProfileChangeRequest_pendingUserId_key` (`pendingUserId`),
  INDEX `MemberProfileChangeRequest_userId_idx` (`userId`),
  INDEX `MemberProfileChangeRequest_status_requestedAt_idx` (`status`, `requestedAt`),
  CONSTRAINT `MemberProfileChangeRequest_userId_fkey`
    FOREIGN KEY (`userId`) REFERENCES `user` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
