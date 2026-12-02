USE `ruai_family_hospital`;

INSERT INTO `services` (`service_name`, `description`, `is_active`) VALUES
  (
    'Emergency',
    '24/7 rapid-response emergency care, trauma stabilization, and acute medical interventions staffed by dedicated emergency clinicians.',
    1
  ),
  (
    'Inpatient',
    'Comfortable, well-monitored general and private wards backed by round-the-clock nursing and specialist physician rounds.',
    1
  ),
  (
    'Outpatient',
    'Prompt general consultations, specialist clinics, minor procedures, and follow-up reviews without overnight admission.',
    1
  ),
  (
    'Maternity',
    'Comprehensive antenatal clinics, modern delivery suites, and supportive postnatal care for mothers and newborns.',
    1
  ),
  (
    'Paediatrics',
    'Gentle, specialized medical care, childhood immunizations, and growth monitoring tailored for infants, children, and adolescents.',
    1
  ),
  (
    'Laboratory',
    'Accredited clinical pathology, hematology, microbiology, and biochemistry testing delivering accurate, timely diagnostic results.',
    1
  ),
  (
    'Pharmacy',
    '24-hour fully stocked inpatient and outpatient pharmacy dispensing quality-assured medications with professional pharmacist counseling.',
    1
  )
ON DUPLICATE KEY UPDATE
  `description` = VALUES(`description`),
  `is_active` = VALUES(`is_active`);