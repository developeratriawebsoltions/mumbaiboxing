ALTER TABLE `boxer_tournament_history`
  ALTER COLUMN `status` SET DEFAULT 'PENDING_ACADEMY_REVIEW',
  ADD COLUMN `academyReviewedBy` INTEGER NULL,
  ADD COLUMN `academyReviewedAt` DATETIME(3) NULL,
  ADD COLUMN `academyReviewerRole` VARCHAR(191) NULL;
