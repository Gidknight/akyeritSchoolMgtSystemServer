insert into schools (id, tenant_code, name, branch, academic_session, term, currency, plan, region, data_residency, compliance_tier)
values ('SCH-001', 'schoolcore-demo', 'SchoolCore Demo Academy', 'Main Campus', '2025/2026', 'Third Term', 'NGN', 'Enterprise', 'Lagos, Nigeria', 'West Africa', 'Government and Private School Ready')
on conflict (id) do update set
  tenant_code = excluded.tenant_code,
  plan = excluded.plan,
  region = excluded.region,
  data_residency = excluded.data_residency,
  compliance_tier = excluded.compliance_tier;

insert into campuses (id, school_id, name, city, students, staff, status)
values
  ('CAM-001', 'SCH-001', 'Main Campus', 'Lagos', 1280, 118, 'Operational'),
  ('CAM-002', 'SCH-001', 'Annex Campus', 'Lekki', 640, 54, 'Operational'),
  ('CAM-003', 'SCH-001', 'Boarding Campus', 'Epe', 410, 39, 'Expansion')
on conflict (id) do nothing;

insert into enterprise_modules (school_id, name, owner, status, uptime, risk)
values
  ('SCH-001', 'Admissions', 'Registrar', 'Live', '99.98%', 'Low'),
  ('SCH-001', 'Finance', 'Bursar', 'Live', '99.95%', 'Medium'),
  ('SCH-001', 'Academics', 'Director of Studies', 'Live', '99.97%', 'Low'),
  ('SCH-001', 'Transport', 'Operations', 'Live', '99.92%', 'Medium'),
  ('SCH-001', 'Compliance', 'School Admin', 'Ready', '99.99%', 'Low')
on conflict (school_id, name) do nothing;

insert into users (school_id, full_name, email, password_hash, role, status, last_login)
values
  ('SCH-001', 'System Administrator', 'admin@schoolcore.local', 'pbkdf2$120000$schoolcore-admin-salt$35730f6db80873a6dc724e070064c8dce515064303d7e1fa43f4ef841f8b6ea7', 'Super Admin', 'Active', '2026-05-31T08:10:00.000Z'),
  ('SCH-001', 'Finance Officer', 'accounts@schoolcore.local', 'pbkdf2$120000$schoolcore-finance-salt$020e11c9c5a199f83846456474b1740e556fc6af2f4ffe97b9e23b36f507c77b', 'Accountant', 'Active', '2026-05-30T16:25:00.000Z'),
  ('SCH-001', 'Class Teacher', 'teacher@schoolcore.local', 'pbkdf2$120000$schoolcore-teacher-salt$fea13dd77c188e41cd810fe8a673947caf360d94d4b8bfd9c1bfbd8fcd56c796', 'Teacher', 'Active', '2026-05-31T07:45:00.000Z')
on conflict (email) do update set
  password_hash = excluded.password_hash,
  role = excluded.role,
  status = excluded.status;

insert into students (id, school_id, full_name, class_name, department, guardian_name, status, attendance_status, score, fee_paid, fee_due, campus_id, risk_level, admission_status)
values
  ('STU-1024', 'SCH-001', 'Adaeze Okafor', 'SSS 1 Science', 'Science', 'Mrs. Amaka Musa', 'Active', 'present', 86, 580000, 620000, 'CAM-001', 'Low', 'Enrolled'),
  ('STU-1025', 'SCH-001', 'Tunde Balogun', 'JSS 2B', 'Junior School', 'Mr. Femi Balogun', 'Active', 'late', 74, 310000, 420000, 'CAM-001', 'Medium', 'Enrolled'),
  ('STU-1026', 'SCH-001', 'Zainab Musa', 'SSS 3 Commercial', 'Commercial', 'Mrs. Amaka Musa', 'Scholarship', 'present', 91, 620000, 620000, 'CAM-002', 'Low', 'Graduating'),
  ('STU-1027', 'SCH-001', 'Chinedu Eze', 'JSS 1A', 'Junior School', 'Mr. Kingsley Eze', 'Active', 'absent', 68, 180000, 380000, 'CAM-003', 'High', 'Enrolled'),
  ('STU-1028', 'SCH-001', 'Maryam Lawal', 'SSS 2 Arts', 'Arts', 'Dr. Halima Lawal', 'Active', 'present', 82, 420000, 520000, 'CAM-002', 'Low', 'Enrolled')
on conflict (id) do nothing;

insert into guardians (id, school_id, full_name, phone, email, linked_students)
values
  ('PAR-001', 'SCH-001', 'Mrs. Amaka Musa', '+2348010001001', 'amaka@example.com', 2),
  ('PAR-002', 'SCH-001', 'Mr. Femi Balogun', '+2348010001002', 'femi@example.com', 1),
  ('PAR-003', 'SCH-001', 'Mr. Kingsley Eze', '+2348010001003', 'kingsley@example.com', 1),
  ('PAR-004', 'SCH-001', 'Dr. Halima Lawal', '+2348010001004', 'halima@example.com', 1)
on conflict (id) do nothing;

insert into staff (id, school_id, full_name, role_title, department, attendance_status, payroll_status, salary, campus_id, contract)
values
  ('STA-201', 'SCH-001', 'Grace Ibekwe', 'Mathematics Teacher', 'Science', 'Present', 'Ready', 280000, 'CAM-001', 'Full-time'),
  ('STA-202', 'SCH-001', 'Samuel Nwosu', 'Accountant', 'Finance', 'Present', 'Approved', 310000, 'CAM-001', 'Full-time'),
  ('STA-203', 'SCH-001', 'Ibrahim Danjuma', 'Transport Manager', 'Operations', 'Late', 'Review', 235000, 'CAM-003', 'Full-time'),
  ('STA-204', 'SCH-001', 'Linda Adebayo', 'English Teacher', 'Arts', 'Leave', 'Ready', 265000, 'CAM-002', 'Full-time')
on conflict (id) do nothing;

insert into classes (id, school_id, name, department, teacher, capacity, enrolled)
values
  ('CLS-001', 'SCH-001', 'JSS 1A', 'Junior School', 'Linda Adebayo', 45, 39),
  ('CLS-002', 'SCH-001', 'JSS 2B', 'Junior School', 'Grace Ibekwe', 45, 42),
  ('CLS-003', 'SCH-001', 'SSS 1 Science', 'Science', 'Grace Ibekwe', 40, 36),
  ('CLS-004', 'SCH-001', 'SSS 2 Arts', 'Arts', 'Linda Adebayo', 38, 34),
  ('CLS-005', 'SCH-001', 'SSS 3 Commercial', 'Commercial', 'Samuel Nwosu', 35, 31)
on conflict (id) do nothing;

insert into subjects (id, school_id, name, department, teacher, periods, status)
values
  ('SUB-001', 'SCH-001', 'Mathematics', 'Science', 'Grace Ibekwe', 6, 'Allocated'),
  ('SUB-002', 'SCH-001', 'English Language', 'Arts', 'Linda Adebayo', 5, 'Allocated'),
  ('SUB-003', 'SCH-001', 'Financial Accounting', 'Commercial', 'Samuel Nwosu', 4, 'Allocated'),
  ('SUB-004', 'SCH-001', 'Basic Science', 'Junior School', 'Grace Ibekwe', 4, 'Allocated')
on conflict (id) do nothing;

insert into timetable (id, school_id, day, start_time, class_name, subject, room)
values
  ('TIM-001', 'SCH-001', 'Monday', '08:00', 'SSS 1 Science', 'Mathematics', 'Lab 2'),
  ('TIM-002', 'SCH-001', 'Tuesday', '10:00', 'SSS 2 Arts', 'English Language', 'A204'),
  ('TIM-003', 'SCH-001', 'Wednesday', '11:30', 'SSS 3 Commercial', 'Financial Accounting', 'C110')
on conflict (id) do nothing;

insert into exams (id, school_id, name, class_name, exam_date, status)
values
  ('EXM-001', 'SCH-001', 'Third Term Mathematics', 'SSS 1 Science', '2026-06-10', 'Scheduled'),
  ('EXM-002', 'SCH-001', 'Junior Science Practical', 'JSS 2B', '2026-06-12', 'Draft'),
  ('EXM-003', 'SCH-001', 'Mock WAEC Accounting', 'SSS 3 Commercial', '2026-06-14', 'Published')
on conflict (id) do nothing;

insert into results (id, school_id, student_id, subject, score, grade, gpa)
values
  ('RES-001', 'SCH-001', 'STU-1024', 'Mathematics', 86, 'A', 4.6),
  ('RES-002', 'SCH-001', 'STU-1025', 'Basic Science', 74, 'B', 3.8),
  ('RES-003', 'SCH-001', 'STU-1026', 'Financial Accounting', 91, 'A', 4.9)
on conflict (id) do nothing;

insert into fee_invoices (student_id, title, amount, amount_paid, status)
values
  ('STU-1024', 'Third Term Fees', 620000, 580000, 'Partial'),
  ('STU-1025', 'Third Term Fees', 420000, 310000, 'Partial'),
  ('STU-1026', 'Third Term Fees', 620000, 620000, 'Paid'),
  ('STU-1027', 'Third Term Fees', 380000, 180000, 'Overdue'),
  ('STU-1028', 'Third Term Fees', 520000, 420000, 'Partial')
on conflict (student_id, title) do nothing;

insert into payroll_runs (id, school_id, period, gross, deductions, status)
values
  ('PAY-001', 'SCH-001', 'May 2026', 1090000, 74000, 'Approved'),
  ('PAY-002', 'SCH-001', 'June 2026', 1090000, 68000, 'Review')
on conflict (id) do nothing;

insert into leave_requests (id, school_id, staff_name, leave_type, days, status)
values
  ('LEV-001', 'SCH-001', 'Linda Adebayo', 'Medical', 3, 'Approved'),
  ('LEV-002', 'SCH-001', 'Ibrahim Danjuma', 'Annual', 5, 'Pending')
on conflict (id) do nothing;

insert into expenses (id, school_id, name, amount, status)
values
  ('EXP-501', 'SCH-001', 'Teacher salaries', 1850000, 'Scheduled'),
  ('EXP-502', 'SCH-001', 'Laboratory supplies', 420000, 'Pending'),
  ('EXP-503', 'SCH-001', 'Transport maintenance', 280000, 'Approved'),
  ('EXP-504', 'SCH-001', 'Library procurement', 190000, 'Review')
on conflict (id) do nothing;

insert into payment_integrations (id, school_id, name, status, settlement, success_rate)
values
  ('INT-001', 'SCH-001', 'Paystack', 'Connected', 'T+1', 98.4),
  ('INT-002', 'SCH-001', 'Flutterwave', 'Connected', 'T+2', 97.9),
  ('INT-003', 'SCH-001', 'Stripe', 'Standby', 'T+3', 0)
on conflict (id) do nothing;

insert into messages (id, school_id, channel, audience, body, sent_time)
values
  ('MSG-901', 'SCH-001', 'SMS', 'All Parents', 'Third term fee reminders have been queued.', '09:20'),
  ('MSG-902', 'SCH-001', 'Email', 'SSS Classes', 'Exam timetable draft is ready for review.', '08:45')
on conflict (id) do nothing;

insert into library_books (id, school_id, title, category, copies, available, status)
values
  ('LIB-001', 'SCH-001', 'New General Mathematics', 'Textbook', 42, 35, 'Healthy'),
  ('LIB-002', 'SCH-001', 'Invisible Man', 'Literature', 18, 11, 'Healthy'),
  ('LIB-003', 'SCH-001', 'Chemistry Practical Guide', 'Science', 25, 4, 'Reorder')
on conflict (id) do nothing;

insert into library_loans (id, school_id, book, borrower, due_date, fine)
values
  ('LOA-001', 'SCH-001', 'New General Mathematics', 'Adaeze Okafor', '2026-06-05', 0),
  ('LOA-002', 'SCH-001', 'Chemistry Practical Guide', 'Tunde Balogun', '2026-05-28', 1500)
on conflict (id) do nothing;

insert into hostel_rooms (id, school_id, room, block, capacity, occupied, status)
values
  ('HOS-001', 'SCH-001', 'A-101', 'Senior Girls', 4, 4, 'Full'),
  ('HOS-002', 'SCH-001', 'B-204', 'Junior Boys', 6, 5, 'Available'),
  ('HOS-003', 'SCH-001', 'C-012', 'Medical Hold', 2, 0, 'Reserved')
on conflict (id) do nothing;

insert into transport_routes (id, school_id, name, driver, vehicle, students, status)
values
  ('RTE-001', 'SCH-001', 'Lekki Route', 'Mr. Okon', 'BUS-014', 32, 'On Schedule'),
  ('RTE-002', 'SCH-001', 'Yaba Route', 'Mrs. Bello', 'BUS-008', 27, 'Delayed'),
  ('RTE-003', 'SCH-001', 'Ikorodu Route', 'Mr. Sani', 'BUS-021', 41, 'On Schedule')
on conflict (id) do nothing;

insert into vehicles (id, school_id, plate, capacity, maintenance)
values
  ('BUS-014', 'SCH-001', 'LND-204-SC', 36, 'Clear'),
  ('BUS-008', 'SCH-001', 'APP-441-SC', 32, 'Due'),
  ('BUS-021', 'SCH-001', 'FKJ-118-SC', 45, 'Clear')
on conflict (id) do nothing;

insert into pickup_records (id, school_id, route, completed, missed, status)
values
  ('PIC-001', 'SCH-001', 'Lekki Route', 30, 2, 'Reconciling'),
  ('PIC-002', 'SCH-001', 'Yaba Route', 25, 2, 'Escalated')
on conflict (id) do nothing;

insert into inventory_assets (id, school_id, name, category, quantity, condition, value)
values
  ('AST-001', 'SCH-001', 'Dell Latitude Laptops', 'ICT', 48, 'Good', 33600000),
  ('AST-002', 'SCH-001', 'Chemistry Lab Kits', 'Laboratory', 12, 'Fair', 4800000),
  ('AST-003', 'SCH-001', 'Projectors', 'Classroom', 18, 'Good', 7200000)
on conflict (id) do nothing;

insert into procurement_orders (id, school_id, vendor, item, amount, status)
values
  ('PRC-001', 'SCH-001', 'STEM Supplies Ltd', 'Microscope lenses', 850000, 'Awaiting Approval'),
  ('PRC-002', 'SCH-001', 'Metro Books', 'Library restock', 460000, 'Approved')
on conflict (id) do nothing;

insert into compliance_reports (id, school_id, name, due_date, status, owner)
values
  ('CMP-001', 'SCH-001', 'Government enrollment return', '2026-06-18', 'Draft', 'Registrar'),
  ('CMP-002', 'SCH-001', 'Safeguarding incident register', '2026-06-01', 'Ready', 'Admin'),
  ('CMP-003', 'SCH-001', 'Financial audit pack', '2026-06-30', 'Collecting Evidence', 'Bursar')
on conflict (id) do nothing;

insert into documents (id, school_id, name, document_type, retention, status)
values
  ('DOC-001', 'SCH-001', 'Admission policy', 'Policy', '7 years', 'Current'),
  ('DOC-002', 'SCH-001', 'Staff contracts batch', 'HR', '10 years', 'Review'),
  ('DOC-003', 'SCH-001', 'WAEC registration evidence', 'Compliance', 'Permanent', 'Current')
on conflict (id) do nothing;

insert into audit_logs (id, actor, action, module, severity, ip_address, created_at)
values
  ('AUD-001', 'System Administrator', 'Approved payment gateway configuration', 'Finance', 'Info', '10.10.0.12', '2026-05-31T08:12:00.000Z'),
  ('AUD-002', 'Finance Officer', 'Exported outstanding fee report', 'Finance', 'Review', '10.10.0.22', '2026-05-31T08:40:00.000Z'),
  ('AUD-003', 'Class Teacher', 'Updated JSS 1A attendance', 'Attendance', 'Info', '10.10.0.35', '2026-05-31T09:05:00.000Z')
on conflict (id) do nothing;

insert into revenue_reports (school_id, month, amount, report_order)
values
  ('SCH-001', 'Jan', 1240000, 1),
  ('SCH-001', 'Feb', 1680000, 2),
  ('SCH-001', 'Mar', 1420000, 3),
  ('SCH-001', 'Apr', 2180000, 4),
  ('SCH-001', 'May', 1940000, 5),
  ('SCH-001', 'Jun', 2460000, 6)
on conflict (school_id, month) do nothing;

insert into risk_signals (id, school_id, title, module, severity)
values
  ('RSK-001', 'SCH-001', 'Fee exposure above monthly threshold', 'Finance', 'Medium'),
  ('RSK-002', 'SCH-001', 'Transport route delay pattern', 'Transport', 'Medium'),
  ('RSK-003', 'SCH-001', 'Low stock on chemistry practical guides', 'Library', 'High')
on conflict (id) do nothing;

insert into tasks (id, school_id, title, owner, level)
values
  ('TSK-101', 'SCH-001', 'Approve 4 pending invoices', 'Accountant', 'warn'),
  ('TSK-102', 'SCH-001', 'Review JSS 1A attendance gaps', 'Admin', 'risk'),
  ('TSK-103', 'SCH-001', 'Publish parent notice board update', 'Registrar', 'good'),
  ('TSK-104', 'SCH-001', 'Submit safeguarding compliance register', 'Admin', 'warn')
on conflict (id) do nothing;
