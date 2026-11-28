USE ruai_family_hospital;

CREATE TABLE IF NOT EXISTS career_opportunities (
    opportunity_id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    category ENUM('vacancy', 'internship') NOT NULL DEFAULT 'vacancy',
    department VARCHAR(100) NOT NULL,
    employment_type VARCHAR(60) NOT NULL,
    location VARCHAR(100) DEFAULT 'Ruai, Nairobi',
    description TEXT NOT NULL,
    requirements TEXT,
    application_deadline DATE NOT NULL,
    status ENUM('open', 'closed') NOT NULL DEFAULT 'open',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO career_opportunities 
(title, category, department, employment_type, location, description, requirements, application_deadline, status)
VALUES
('Registered Clinical Officer', 'vacancy', 'Outpatient Department', 'Full-Time', 'Ruai, Nairobi',
 'Provide comprehensive outpatient consultation, diagnosis, and patient care.',
 'Diploma in Clinical Medicine, valid COC practicing license, 2+ years experience.',
 '2026-12-20', 'open'),

('Hospital ICT & HMIS Attachee', 'internship', 'ICT Department', '3-Month Attachment', 'Ruai, Nairobi',
 'Assist with helpdesk support, network diagnostics, and hospital management system auditing.',
 'Pursuing a BSc/Diploma in Computer Science or IT, university attachment letter.',
 '2026-12-15', 'open');