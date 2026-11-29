-- Create insurance_partners table
CREATE TABLE IF NOT EXISTS `insurance_partners` (
  `partner_id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `logo_url` VARCHAR(255) DEFAULT NULL,
  `coverage_type` VARCHAR(100) NOT NULL DEFAULT 'Outpatient & Inpatient',
  `notes` VARCHAR(255) DEFAULT NULL,
  `display_order` INT NOT NULL DEFAULT 1,
  `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`partner_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Create patient_faqs table
CREATE TABLE IF NOT EXISTS `patient_faqs` (
  `faq_id` INT NOT NULL AUTO_INCREMENT,
  `question` VARCHAR(255) NOT NULL,
  `answer` TEXT NOT NULL,
  `category` VARCHAR(80) NOT NULL DEFAULT 'General',
  `display_order` INT NOT NULL DEFAULT 1,
  `status` ENUM('published', 'draft') NOT NULL DEFAULT 'published',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`faq_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed initial Kenyan insurance partners
INSERT INTO `insurance_partners` (`name`, `logo_url`, `coverage_type`, `notes`, `display_order`, `status`) VALUES
  ('SHA (Social Health Authority)', '/logos/sha.jpg', 'Outpatient, Inpatient & Maternity', 'Present National ID and active SHA registration.', 1, 'active'),
  ('Jubilee Health Insurance', '/logos/jubilee.jpg', 'Outpatient & Inpatient', 'Smart card and pre-authorization required for admissions.', 2, 'active'),
  ('Britam Health Insurance', '/logos/britam.jpeg', 'Outpatient & Inpatient', 'Valid member card and national ID required.', 3, 'active'),
  ('AAR Insurance', '/logos/aar.png', 'Outpatient & Inpatient', 'Biometric verification at reception.', 4, 'active'),
  ('CIC General Insurance', '/logos/cic.png', 'Outpatient & Inpatient', 'Valid member card and ID required.', 5, 'active'),
  ('Madison Insurance', '/logos/madison.jpg', 'Outpatient & Inpatient', 'Valid member card and ID required.', 6, 'active'),
  ('UAP Old Mutual', '/logos/uap.png', 'Outpatient & Inpatient', 'Valid member card and pre-authorization for inpatient care.', 7, 'active'),
  ('First Assurance', '/logos/first-assurance.png', 'Outpatient & Inpatient', 'Valid member card and ID required.', 8, 'active');

-- Seed initial Patient & Visitor FAQs
INSERT INTO `patient_faqs` (`question`, `answer`, `category`, `display_order`, `status`) VALUES
  ('Do I need an appointment for outpatient consultation, or do you accept walk-ins?', 'We welcome walk-in patients daily from 8:00 AM to 8:00 PM, while our Emergency & Casualty department operates 24/7. Specialist clinics may require prior booking via our reception desk.', 'Appointments & Visits', 1, 'published'),
  ('What documents should I bring for inpatient or maternity admission?', 'Please bring your National ID or Passport, insurance card (or SHA details), any referral letters or previous test results, and personal toiletries. For maternity admissions, also bring your antenatal clinic (ANC) booklet.', 'Admissions', 2, 'published'),
  ('Is SHA accepted for both outpatient and inpatient services?', 'Yes. Ruai Family Hospital accepts Social Health Authority (SHA) cover across eligible outpatient, inpatient, and maternity services. Please verify your active status before visiting reception.', 'Billing & Insurance', 3, 'published'),
  ('How do I request a copy of my medical records, lab results, or discharge summary?', 'Discharge summaries and lab results are issued upon clearance. For historical medical records or insurance claim reports, visit the Health Records desk with your National ID.', 'Medical Records', 4, 'published'),
  ('Where is visitor parking located, and is the hospital wheelchair accessible?', 'Secure visitor parking is available right next to the main hospital entrance along Kangundo Road, and all consultation rooms, wards, and washrooms are step-free and wheelchair accessible.', 'Hospital Facilities', 5, 'published');