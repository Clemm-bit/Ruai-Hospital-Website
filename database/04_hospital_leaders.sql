USE `ruai_family_hospital`;

CREATE TABLE IF NOT EXISTS `hospital_leaders` (
  `leader_id` INT NOT NULL AUTO_INCREMENT,
  `full_name` VARCHAR(120) NOT NULL,
  `role_title` VARCHAR(120) NOT NULL,
  `department` VARCHAR(100) DEFAULT NULL,
  `qualifications` VARCHAR(255) DEFAULT NULL,
  `bio` TEXT DEFAULT NULL,
  `photo_url` VARCHAR(255) DEFAULT NULL,
  `show_on_home` TINYINT(1) NOT NULL DEFAULT 1,
  `display_order` INT NOT NULL DEFAULT 1,
  `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`leader_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed initial hospital leadership (replace names, bios, and photo_url paths in frontend/public/leaders/)
INSERT INTO `hospital_leaders` (`full_name`, `role_title`, `photo_url`, `show_on_home`, `display_order`, `status`) VALUES
  ('Dr. Samuel Kariuki', 'Board Chairperson', '/leaders/boardchairperson.jpg', 1, 1, 'active'),
  ('Dr. Viraj Singh', 'Group Chief Executive Officer', '/leaders/groupceo.jpg', 1, 2, 'active'),
  ('Dr. David Kamau', 'Managing Director', '/leaders/managingDirector.jpg', 1, 3, 'active'),
  ('Mr. Peter Otieno', 'Head of Internal Audit', '/leaders/internalAudit.jpg', 1, 4, 'active'),
  ('Ms. Faith Mutua', 'Company Secretary', '/leaders/companySecretary.jpg', 1, 5, 'active'),
  ('Dr. Grace Wanjiku', 'Board Director', '/leaders/director1.jpg', 1, 6, 'active'),
  ('Dr. Boniface Wamalwa', 'Board Director', '/leaders/director2.jpg', 1, 7, 'active');