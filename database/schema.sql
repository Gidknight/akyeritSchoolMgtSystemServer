create extension if not exists pgcrypto;

create sequence if not exists school_id_seq start 2;
create sequence if not exists student_id_seq start 1029;
create sequence if not exists staff_id_seq start 205;
create sequence if not exists expense_id_seq start 505;
create sequence if not exists message_id_seq start 903;
create sequence if not exists task_id_seq start 104;
create sequence if not exists attendance_id_seq start 1;
create sequence if not exists invoice_id_seq start 1;
create sequence if not exists campus_id_seq start 4;
create sequence if not exists audit_id_seq start 4;


create table if not exists schools (
  id text primary key default ('SCH-' || nextval('school_id_seq')::text),
  name text not null,
  branch text not null default 'Main Campus',
  academic_session text not null,
  term text not null,
  currency text not null default 'NGN',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  school_id text references schools(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  password_hash text,
  role text not null check (role in ('Super Admin', 'Admin', 'Teacher', 'Accountant', 'Parent', 'Student', 'Librarian', 'Transport Manager')),
  status text not null default 'Active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists students (
  id text primary key default ('STU-' || nextval('student_id_seq')::text),
  school_id text references schools(id) on delete cascade,
  full_name text not null,
  class_name text not null,
  department text not null,
  guardian_name text not null,
  status text not null default 'Active',
  attendance_status text not null default 'present' check (attendance_status in ('present', 'late', 'absent')),
  score numeric(5, 2) not null default 0,
  fee_paid numeric(12, 2) not null default 0,
  fee_due numeric(12, 2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists staff (
  id text primary key default ('STA-' || nextval('staff_id_seq')::text),
  school_id text references schools(id) on delete cascade,
  full_name text not null,
  role_title text not null,
  department text not null,
  attendance_status text not null default 'Present',
  payroll_status text not null default 'Ready',
  salary numeric(12, 2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists attendance_records (
  id text primary key default ('ATT-' || nextval('attendance_id_seq')::text),
  student_id text not null references students(id) on delete cascade,
  status text not null check (status in ('present', 'late', 'absent')),
  recorded_at timestamptz not null default now()
);

create table if not exists fee_invoices (
  id text primary key default ('INV-' || nextval('invoice_id_seq')::text),
  student_id text not null references students(id) on delete cascade,
  title text not null,
  amount numeric(12, 2) not null,
  amount_paid numeric(12, 2) not null default 0,
  due_date date,
  status text not null default 'Pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_invoices_student_title on fee_invoices(student_id, title);

create table if not exists expenses (
  id text primary key default ('EXP-' || nextval('expense_id_seq')::text),
  school_id text references schools(id) on delete cascade,
  name text not null,
  amount numeric(12, 2) not null,
  status text not null default 'Pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists messages (
  id text primary key default ('MSG-' || nextval('message_id_seq')::text),
  school_id text references schools(id) on delete cascade,
  channel text not null check (channel in ('SMS', 'Email', 'Push', 'Notice Board')),
  audience text not null,
  body text not null,
  sent_time text not null,
  created_at timestamptz not null default now()
);

create table if not exists revenue_reports (
  id bigserial primary key,
  school_id text references schools(id) on delete cascade,
  month text not null,
  amount numeric(12, 2) not null,
  report_order int not null,
  created_at timestamptz not null default now()
);

create unique index if not exists idx_revenue_school_month on revenue_reports(school_id, month);

create table if not exists tasks (
  id text primary key default ('TSK-' || nextval('task_id_seq')::text),
  school_id text references schools(id) on delete cascade,
  title text not null,
  owner text not null,
  level text not null check (level in ('good', 'warn', 'risk')),
  created_at timestamptz not null default now()
);

create index if not exists idx_students_school on students(school_id);
create index if not exists idx_students_class on students(class_name);
create index if not exists idx_attendance_student on attendance_records(student_id);
create index if not exists idx_messages_school on messages(school_id);
create index if not exists idx_invoices_student on fee_invoices(student_id);

alter table schools add column if not exists tenant_code text unique;
alter table schools add column if not exists plan text not null default 'Enterprise';
alter table schools add column if not exists region text;
alter table schools add column if not exists data_residency text;
alter table schools add column if not exists compliance_tier text;
alter table users add column if not exists last_login timestamptz;
alter table students add column if not exists campus_id text;
alter table students add column if not exists risk_level text default 'Low';
alter table students add column if not exists admission_status text default 'Enrolled';
alter table staff add column if not exists campus_id text;
alter table staff add column if not exists contract text default 'Full-time';

create table if not exists campuses (
  id text primary key default ('CAM-' || nextval('campus_id_seq')::text),
  school_id text references schools(id) on delete cascade,
  name text not null,
  city text not null,
  students int not null default 0,
  staff int not null default 0,
  status text not null default 'Operational'
);

create table if not exists enterprise_modules (
  id bigserial primary key,
  school_id text references schools(id) on delete cascade,
  name text not null,
  owner text not null,
  status text not null,
  uptime text not null,
  risk text not null
);
create unique index if not exists idx_enterprise_modules_school_name on enterprise_modules(school_id, name);

create table if not exists guardians (
  id text primary key,
  school_id text references schools(id) on delete cascade,
  full_name text not null,
  phone text,
  email text,
  linked_students int not null default 0
);

create table if not exists classes (
  id text primary key,
  school_id text references schools(id) on delete cascade,
  name text not null,
  department text not null,
  teacher text not null,
  capacity int not null default 0,
  enrolled int not null default 0
);

create table if not exists subjects (
  id text primary key,
  school_id text references schools(id) on delete cascade,
  name text not null,
  department text not null,
  teacher text not null,
  periods int not null default 0,
  status text not null default 'Allocated'
);

create table if not exists timetable (
  id text primary key,
  school_id text references schools(id) on delete cascade,
  day text not null,
  start_time text not null,
  class_name text not null,
  subject text not null,
  room text not null
);

create table if not exists exams (
  id text primary key,
  school_id text references schools(id) on delete cascade,
  name text not null,
  class_name text not null,
  exam_date date not null,
  status text not null default 'Draft'
);

create table if not exists results (
  id text primary key,
  school_id text references schools(id) on delete cascade,
  student_id text references students(id) on delete cascade,
  subject text not null,
  score numeric(5, 2) not null,
  grade text not null,
  gpa numeric(3, 2) not null
);

create table if not exists payroll_runs (
  id text primary key,
  school_id text references schools(id) on delete cascade,
  period text not null,
  gross numeric(12, 2) not null,
  deductions numeric(12, 2) not null default 0,
  status text not null
);

create table if not exists leave_requests (
  id text primary key,
  school_id text references schools(id) on delete cascade,
  staff_name text not null,
  leave_type text not null,
  days int not null,
  status text not null
);

create table if not exists payment_integrations (
  id text primary key,
  school_id text references schools(id) on delete cascade,
  name text not null,
  status text not null,
  settlement text not null,
  success_rate numeric(5, 2) not null default 0
);

create table if not exists library_books (
  id text primary key,
  school_id text references schools(id) on delete cascade,
  title text not null,
  category text not null,
  copies int not null,
  available int not null,
  status text not null
);

create table if not exists library_loans (
  id text primary key,
  school_id text references schools(id) on delete cascade,
  book text not null,
  borrower text not null,
  due_date date not null,
  fine numeric(12, 2) not null default 0
);

create table if not exists hostel_rooms (
  id text primary key,
  school_id text references schools(id) on delete cascade,
  room text not null,
  block text not null,
  capacity int not null,
  occupied int not null,
  status text not null
);

create table if not exists transport_routes (
  id text primary key,
  school_id text references schools(id) on delete cascade,
  name text not null,
  driver text not null,
  vehicle text not null,
  students int not null,
  status text not null
);

create table if not exists vehicles (
  id text primary key,
  school_id text references schools(id) on delete cascade,
  plate text not null,
  capacity int not null,
  maintenance text not null
);

create table if not exists pickup_records (
  id text primary key,
  school_id text references schools(id) on delete cascade,
  route text not null,
  completed int not null,
  missed int not null,
  status text not null
);

create table if not exists inventory_assets (
  id text primary key,
  school_id text references schools(id) on delete cascade,
  name text not null,
  category text not null,
  quantity int not null,
  condition text not null,
  value numeric(12, 2) not null
);

create table if not exists procurement_orders (
  id text primary key,
  school_id text references schools(id) on delete cascade,
  vendor text not null,
  item text not null,
  amount numeric(12, 2) not null,
  status text not null
);

create table if not exists compliance_reports (
  id text primary key,
  school_id text references schools(id) on delete cascade,
  name text not null,
  due_date date not null,
  status text not null,
  owner text not null
);

create table if not exists documents (
  id text primary key,
  school_id text references schools(id) on delete cascade,
  name text not null,
  document_type text not null,
  retention text not null,
  status text not null
);

create table if not exists audit_logs (
  id text primary key default ('AUD-' || nextval('audit_id_seq')::text),
  actor text not null,
  action text not null,
  module text not null,
  severity text not null default 'Info',
  ip_address text,
  created_at timestamptz not null default now()
);

create table if not exists risk_signals (
  id text primary key,
  school_id text references schools(id) on delete cascade,
  title text not null,
  module text not null,
  severity text not null
);

create index if not exists idx_audit_logs_created_at on audit_logs(created_at desc);
create index if not exists idx_risk_signals_module on risk_signals(module);
