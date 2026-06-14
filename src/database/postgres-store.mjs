import { readFile } from "node:fs/promises";
import path from "node:path";
import { listRoles } from "../security/rbac.mjs";
import { hashPassword } from "../security/passwords.mjs";

function mapStudent(row) {
  return {
    id: row.id,
    name: row.full_name,
    className: row.class_name,
    department: row.department,
    guardian: row.guardian_name,
    status: row.status,
    attendance: row.attendance_status,
    score: Number(row.score),
    feePaid: Number(row.fee_paid),
    feeDue: Number(row.fee_due),
    campusId: row.campus_id,
    riskLevel: row.risk_level,
    admissionStatus: row.admission_status
  };
}

function mapStaff(row) {
  return {
    id: row.id,
    name: row.full_name,
    role: row.role_title,
    department: row.department,
    attendance: row.attendance_status,
    payroll: row.payroll_status,
    salary: Number(row.salary)
  };
}

function mapMessage(row) {
  return {
    id: row.id,
    channel: row.channel,
    audience: row.audience,
    body: row.body,
    time: row.sent_time
  };
}

function mapExpense(row) {
  return {
    id: row.id,
    name: row.name,
    amount: Number(row.amount),
    status: row.status
  };
}

function mapUser(row) {
  return {
    id: row.id,
    schoolId: row.school_id,
    name: row.full_name,
    email: row.email,
    passwordHash: row.password_hash,
    role: row.role,
    status: row.status,
    lastLogin: row.last_login
  };
}

function publicUser(user) {
  if (!user) return null;
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}

function mapAuditLog(row) {
  return {
    id: row.id,
    actor: row.actor,
    action: row.action,
    module: row.module,
    severity: row.severity,
    ipAddress: row.ip_address,
    createdAt: row.created_at
  };
}

function nowTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export class PostgresStore {
  constructor(config) {
    this.config = config;
    this.pool = null;
  }

  async connect() {
    if (!this.config.databaseUrl) {
      throw new Error("DATABASE_URL is required when STORAGE_DRIVER=postgres");
    }
    const { Pool } = await import("pg");
    this.pool = new Pool({
      connectionString: this.config.databaseUrl,
      ssl: this.config.databaseSsl ? { rejectUnauthorized: false } : false
    });
    await this.pool.query("select 1");
    if (this.config.runMigrations) {
      await this.runSqlFile(path.join(this.config.root, "database", "schema.sql"));
    }
    if (this.config.runSeed) {
      await this.runSqlFile(path.join(this.config.root, "database", "seed.sql"));
    }
    return this;
  }

  async runSqlFile(filePath) {
    const sql = await readFile(filePath, "utf8");
    await this.pool.query(sql);
  }

  async health() {
    const result = await this.pool.query("select name from schools order by created_at asc limit 1");
    return {
      status: "ok",
      storage: "postgres",
      school: result.rows[0]?.name || "SchoolCore"
    };
  }

  async getBootstrap() {
    const [
      school,
      campuses,
      enterpriseModules,
      users,
      students,
      guardians,
      staff,
      classes,
      subjects,
      timetable,
      exams,
      results,
      feeInvoices,
      payrollRuns,
      leaveRequests,
      expenses,
      paymentIntegrations,
      messages,
      libraryBooks,
      libraryLoans,
      hostelRooms,
      transportRoutes,
      vehicles,
      pickupRecords,
      inventoryAssets,
      procurementOrders,
      complianceReports,
      documents,
      auditLogs,
      revenue,
      riskSignals,
      tasks,
      attendanceRecords
    ] =
      await Promise.all([
        this.pool.query("select * from schools order by created_at asc limit 1"),
        this.pool.query("select id, name, city, students, staff, status from campuses order by id asc"),
        this.pool.query("select name, owner, status, uptime, risk from enterprise_modules order by id asc"),
        this.pool.query("select id, school_id, full_name, email, role, status, last_login from users order by created_at asc"),
        this.pool.query("select * from students order by created_at desc"),
        this.pool.query("select id, full_name as name, phone, email, linked_students as \"linkedStudents\" from guardians order by id asc"),
        this.pool.query("select * from staff order by created_at desc"),
        this.pool.query("select id, name, department, teacher, capacity, enrolled from classes order by id asc"),
        this.pool.query("select id, name, department, teacher, periods, status from subjects order by id asc"),
        this.pool.query("select id, day, start_time as time, class_name as \"className\", subject, room from timetable order by id asc"),
        this.pool.query("select id, name, class_name as \"className\", exam_date as date, status from exams order by id asc"),
        this.pool.query("select id, student_id as \"studentId\", subject, score, grade, gpa from results order by id asc"),
        this.pool.query("select id, student_id as \"studentId\", title, amount, amount_paid as paid, status from fee_invoices order by created_at desc"),
        this.pool.query("select id, period, gross, deductions, status from payroll_runs order by id asc"),
        this.pool.query("select id, staff_name as staff, leave_type as type, days, status from leave_requests order by id asc"),
        this.pool.query("select * from expenses order by created_at desc"),
        this.pool.query("select id, name, status, settlement, success_rate as \"successRate\" from payment_integrations order by id asc"),
        this.pool.query("select * from messages order by created_at desc"),
        this.pool.query("select id, title, category, copies, available, status from library_books order by id asc"),
        this.pool.query("select id, book, borrower, due_date as \"dueDate\", fine from library_loans order by id asc"),
        this.pool.query("select id, room, block, capacity, occupied, status from hostel_rooms order by id asc"),
        this.pool.query("select id, name, driver, vehicle, students, status from transport_routes order by id asc"),
        this.pool.query("select id, plate, capacity, maintenance from vehicles order by id asc"),
        this.pool.query("select id, route, completed, missed, status from pickup_records order by id asc"),
        this.pool.query("select id, name, category, quantity, condition, value from inventory_assets order by id asc"),
        this.pool.query("select id, vendor, item, amount, status from procurement_orders order by id asc"),
        this.pool.query("select id, name, due_date as \"dueDate\", status, owner from compliance_reports order by id asc"),
        this.pool.query("select id, name, document_type as type, retention, status from documents order by id asc"),
        this.pool.query("select * from audit_logs order by created_at desc limit 50"),
        this.pool.query("select month, amount from revenue_reports order by report_order asc"),
        this.pool.query("select id, title, module, severity from risk_signals order by id asc"),
        this.pool.query("select id, title, owner, level from tasks order by created_at desc"),
        this.pool.query("select id, student_id as \"studentId\", status, recorded_at as \"recordedAt\" from attendance_records order by recorded_at desc limit 50")
      ]);

    const schoolRow = school.rows[0];
    return {
      school: {
        id: schoolRow.id,
        tenantCode: schoolRow.tenant_code,
        name: schoolRow.name,
        branch: schoolRow.branch,
        academicSession: schoolRow.academic_session,
        term: schoolRow.term,
        currency: schoolRow.currency,
        plan: schoolRow.plan,
        region: schoolRow.region,
        dataResidency: schoolRow.data_residency,
        complianceTier: schoolRow.compliance_tier
      },
      campuses: campuses.rows,
      enterpriseModules: enterpriseModules.rows,
      users: users.rows,
      roles: listRoles(),
      students: students.rows.map(mapStudent),
      guardians: guardians.rows,
      staff: staff.rows.map(mapStaff),
      classes: classes.rows,
      subjects: subjects.rows,
      timetable: timetable.rows,
      exams: exams.rows,
      results: results.rows,
      feeInvoices: feeInvoices.rows,
      payrollRuns: payrollRuns.rows,
      leaveRequests: leaveRequests.rows,
      expenses: expenses.rows.map(mapExpense),
      paymentIntegrations: paymentIntegrations.rows,
      messages: messages.rows.map(mapMessage),
      libraryBooks: libraryBooks.rows,
      libraryLoans: libraryLoans.rows,
      hostelRooms: hostelRooms.rows,
      transportRoutes: transportRoutes.rows,
      vehicles: vehicles.rows,
      pickupRecords: pickupRecords.rows,
      inventoryAssets: inventoryAssets.rows,
      procurementOrders: procurementOrders.rows,
      complianceReports: complianceReports.rows,
      documents: documents.rows,
      auditLogs: auditLogs.rows.map(mapAuditLog),
      revenue: revenue.rows.map((row) => ({ month: row.month, amount: Number(row.amount) })),
      riskSignals: riskSignals.rows,
      tasks: tasks.rows,
      attendanceRecords: attendanceRecords.rows
    };
  }

  async getEnterpriseOverview() {
    const result = await this.pool.query(`
      select
        (select count(*)::int from campuses) as campuses,
        (select count(*)::int from users where status = 'Active') as "activeUsers",
        (select count(*)::int from students) as "activeStudents",
        (select count(*)::int from staff) as "staffCount",
        coalesce(round((select sum(fee_paid) from students) / nullif((select sum(fee_due) from students), 0) * 100), 0)::int as "collectionRate",
        coalesce(round((select count(*) from students where attendance_status = 'present')::numeric / nullif((select count(*) from students), 0) * 100), 0)::int as "attendanceRate",
        coalesce(round((select avg(score) from students)), 0)::int as "academicAverage",
        (select count(*)::int from risk_signals) as "openRisks",
        (select count(*)::int from enterprise_modules where status = 'Live') as "modulesLive",
        (select count(*)::int from compliance_reports where status = 'Ready') as "complianceReady"
    `);
    return result.rows[0];
  }

  async getUserByEmail(email) {
    const result = await this.pool.query("select * from users where lower(email) = lower($1) limit 1", [email]);
    return result.rows[0] ? mapUser(result.rows[0]) : null;
  }

  async listUsers() {
    const result = await this.pool.query(
      "select id, school_id, full_name, email, role, status, last_login from users order by created_at desc"
    );
    return result.rows.map((row) =>
      publicUser({
        id: row.id,
        schoolId: row.school_id,
        name: row.full_name,
        email: row.email,
        role: row.role,
        status: row.status,
        lastLogin: row.last_login
      })
    );
  }

  async createUser(input) {
    const result = await this.pool.query(
      `insert into users (school_id, full_name, email, password_hash, role, status)
       values ('SCH-001', $1, $2, $3, $4, 'Active')
       returning *`,
      [input.name, input.email, hashPassword(input.password), input.role]
    );
    return publicUser(mapUser(result.rows[0]));
  }

  async updateUserStatus(userId, status) {
    const result = await this.pool.query(
      "update users set status = $1, updated_at = now() where id = $2 returning *",
      [status, userId]
    );
    return result.rows[0] ? publicUser(mapUser(result.rows[0])) : null;
  }

  async updateSchool(input) {
    const result = await this.pool.query(
      `update schools set
        name = coalesce($1, name),
        branch = coalesce($2, branch),
        academic_session = coalesce($3, academic_session),
        term = coalesce($4, term),
        currency = coalesce($5, currency),
        plan = coalesce($6, plan),
        region = coalesce($7, region),
        data_residency = coalesce($8, data_residency),
        compliance_tier = coalesce($9, compliance_tier),
        updated_at = now()
       where id = 'SCH-001'
       returning *`,
      [
        input.name || null,
        input.branch || null,
        input.academicSession || null,
        input.term || null,
        input.currency || null,
        input.plan || null,
        input.region || null,
        input.dataResidency || null,
        input.complianceTier || null
      ]
    );
    const row = result.rows[0];
    return {
      id: row.id,
      tenantCode: row.tenant_code,
      name: row.name,
      branch: row.branch,
      academicSession: row.academic_session,
      term: row.term,
      currency: row.currency,
      plan: row.plan,
      region: row.region,
      dataResidency: row.data_residency,
      complianceTier: row.compliance_tier
    };
  }

  async createCampus(input) {
    const result = await this.pool.query(
      `insert into campuses (school_id, name, city, students, staff, status)
       values ('SCH-001', $1, $2, $3, $4, $5)
       returning id, name, city, students, staff, status`,
      [
        input.name,
        input.city,
        Number(input.students || 0),
        Number(input.staff || 0),
        input.status || "Operational"
      ]
    );
    return result.rows[0];
  }

  async listAuditLogs() {
    const result = await this.pool.query("select * from audit_logs order by created_at desc limit 100");
    return result.rows.map(mapAuditLog);
  }

  async appendAuditLog(input) {
    const result = await this.pool.query(
      `insert into audit_logs (actor, action, module, severity, ip_address)
       values ($1, $2, $3, $4, $5)
       returning *`,
      [
        input.actor || "System",
        input.action,
        input.module || "Platform",
        input.severity || "Info",
        input.ipAddress || "127.0.0.1"
      ]
    );
    return mapAuditLog(result.rows[0]);
  }

  async listEnterpriseCollection(name) {
    if (name === "roles") return listRoles();
    const queries = {
      campuses: "select id, name, city, students, staff, status from campuses order by id asc",
      enterpriseModules: "select name, owner, status, uptime, risk from enterprise_modules order by id asc",
      guardians: "select id, full_name as name, phone, email, linked_students as \"linkedStudents\" from guardians order by id asc",
      classes: "select id, name, department, teacher, capacity, enrolled from classes order by id asc",
      subjects: "select id, name, department, teacher, periods, status from subjects order by id asc",
      timetable: "select id, day, start_time as time, class_name as \"className\", subject, room from timetable order by id asc",
      exams: "select id, name, class_name as \"className\", exam_date as date, status from exams order by id asc",
      results: "select id, student_id as \"studentId\", subject, score, grade, gpa from results order by id asc",
      feeInvoices: "select id, student_id as \"studentId\", title, amount, amount_paid as paid, status from fee_invoices order by created_at desc",
      payrollRuns: "select id, period, gross, deductions, status from payroll_runs order by id asc",
      leaveRequests: "select id, staff_name as staff, leave_type as type, days, status from leave_requests order by id asc",
      paymentIntegrations: "select id, name, status, settlement, success_rate as \"successRate\" from payment_integrations order by id asc",
      libraryBooks: "select id, title, category, copies, available, status from library_books order by id asc",
      libraryLoans: "select id, book, borrower, due_date as \"dueDate\", fine from library_loans order by id asc",
      hostelRooms: "select id, room, block, capacity, occupied, status from hostel_rooms order by id asc",
      transportRoutes: "select id, name, driver, vehicle, students, status from transport_routes order by id asc",
      vehicles: "select id, plate, capacity, maintenance from vehicles order by id asc",
      pickupRecords: "select id, route, completed, missed, status from pickup_records order by id asc",
      inventoryAssets: "select id, name, category, quantity, condition, value from inventory_assets order by id asc",
      procurementOrders: "select id, vendor, item, amount, status from procurement_orders order by id asc",
      complianceReports: "select id, name, due_date as \"dueDate\", status, owner from compliance_reports order by id asc",
      documents: "select id, name, document_type as type, retention, status from documents order by id asc",
      riskSignals: "select id, title, module, severity from risk_signals order by id asc"
    };
    if (!queries[name]) return null;
    const result = await this.pool.query(queries[name]);
    return result.rows;
  }

  async listStudents() {
    const result = await this.pool.query("select * from students order by created_at desc");
    return result.rows.map(mapStudent);
  }

  async createStudent(input) {
    const result = await this.pool.query(
      `insert into students
        (school_id, full_name, class_name, department, guardian_name, status, attendance_status, score, fee_paid, fee_due, campus_id, risk_level, admission_status)
       values ('SCH-001', $1, $2, $3, $4, 'Active', 'present', $5, $6, $7, $8, 'Low', 'Enrolled')
       returning *`,
      [
        input.name,
        input.className,
        input.department,
        input.guardian,
        Number(input.score || 72),
        Number(input.feePaid || 0),
        Number(input.feeDue || 380000),
        input.campusId || "CAM-001"
      ]
    );
    return mapStudent(result.rows[0]);
  }

  async updateAttendance(studentId, status) {
    const client = await this.pool.connect();
    try {
      await client.query("begin");
      const studentResult = await client.query(
        "update students set attendance_status = $1, updated_at = now() where id = $2 returning *",
        [status, studentId]
      );
      if (!studentResult.rows[0]) {
        await client.query("rollback");
        return null;
      }
      const recordResult = await client.query(
        "insert into attendance_records (student_id, status) values ($1, $2) returning id, student_id as \"studentId\", status, recorded_at as \"recordedAt\"",
        [studentId, status]
      );
      await client.query("commit");
      return {
        student: mapStudent(studentResult.rows[0]),
        record: recordResult.rows[0]
      };
    } catch (error) {
      await client.query("rollback");
      throw error;
    } finally {
      client.release();
    }
  }

  async listStaff() {
    const result = await this.pool.query("select * from staff order by created_at desc");
    return result.rows.map(mapStaff);
  }

  async listExpenses() {
    const result = await this.pool.query("select * from expenses order by created_at desc");
    return result.rows.map(mapExpense);
  }

  async listMessages() {
    const result = await this.pool.query("select * from messages order by created_at desc");
    return result.rows.map(mapMessage);
  }

  async createMessage(input) {
    const result = await this.pool.query(
      "insert into messages (channel, audience, body, sent_time) values ($1, $2, $3, $4) returning *",
      [input.channel, input.audience, input.body, nowTime()]
    );
    return mapMessage(result.rows[0]);
  }

  async queueFeeReminders() {
    const overdue = await this.pool.query("select count(*)::int as count from students where fee_paid < fee_due");
    const count = overdue.rows[0].count;
    const message = await this.createMessage({
      channel: "SMS",
      audience: "Fee Defaulters",
      body: `${count} fee reminder${count === 1 ? "" : "s"} queued for parents.`
    });
    return {
      count,
      message
    };
  }
}
