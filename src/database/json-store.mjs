import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createSeedData } from "./seed.mjs";
import { listRoles } from "../security/rbac.mjs";
import { hashPassword } from "../security/passwords.mjs";

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function nextId(prefix, items) {
  const highest = items.reduce((max, item) => {
    const [, number] = String(item.id || "").split("-");
    return Math.max(max, Number(number || 0));
  }, 0);
  return `${prefix}-${highest + 1}`;
}

function nowTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function publicUser(user) {
  if (!user) return null;
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}

function collectionRate(students) {
  const paid = students.reduce((sum, student) => sum + Number(student.feePaid || 0), 0);
  const due = students.reduce((sum, student) => sum + Number(student.feeDue || 0), 0);
  return due ? Math.round((paid / due) * 100) : 0;
}

function attendanceRate(students) {
  return students.length
    ? Math.round((students.filter((student) => student.attendance === "present").length / students.length) * 100)
    : 0;
}

function academicAverage(students) {
  return students.length
    ? Math.round(students.reduce((sum, student) => sum + Number(student.score || 0), 0) / students.length)
    : 0;
}

export class JsonStore {
  constructor(config) {
    this.config = config;
    this.data = null;
  }

  async connect() {
    await mkdir(path.dirname(this.config.dataFile), { recursive: true });
    try {
      const raw = await readFile(this.config.dataFile, "utf8");
      this.data = JSON.parse(raw);
    } catch {
      this.data = createSeedData();
      await this.save();
    }
    return this;
  }

  async save() {
    const body = JSON.stringify(
      {
        ...this.data,
        updatedAt: new Date().toISOString()
      },
      null,
      2
    );
    await writeFile(this.config.dataFile, body);
  }

  async health() {
    return {
      status: "ok",
      storage: "json",
      school: this.data.school.name
    };
  }

  async getBootstrap() {
    return clone({
      school: this.data.school,
      campuses: this.data.campuses,
      enterpriseModules: this.data.enterpriseModules,
      users: this.data.users.map(publicUser),
      roles: listRoles(),
      students: this.data.students,
      guardians: this.data.guardians,
      staff: this.data.staff,
      classes: this.data.classes,
      subjects: this.data.subjects,
      timetable: this.data.timetable,
      exams: this.data.exams,
      results: this.data.results,
      feeInvoices: this.data.feeInvoices,
      payrollRuns: this.data.payrollRuns,
      leaveRequests: this.data.leaveRequests,
      expenses: this.data.expenses,
      paymentIntegrations: this.data.paymentIntegrations,
      messages: this.data.messages,
      attendanceRecords: this.data.attendanceRecords,
      libraryBooks: this.data.libraryBooks,
      libraryLoans: this.data.libraryLoans,
      hostelRooms: this.data.hostelRooms,
      transportRoutes: this.data.transportRoutes,
      vehicles: this.data.vehicles,
      pickupRecords: this.data.pickupRecords,
      inventoryAssets: this.data.inventoryAssets,
      procurementOrders: this.data.procurementOrders,
      complianceReports: this.data.complianceReports,
      documents: this.data.documents,
      auditLogs: this.data.auditLogs,
      revenue: this.data.revenue,
      riskSignals: this.data.riskSignals,
      tasks: this.data.tasks
    });
  }

  async getEnterpriseOverview() {
    return clone({
      campuses: this.data.campuses.length,
      activeUsers: this.data.users.filter((user) => user.status === "Active").length,
      activeStudents: this.data.students.length,
      staffCount: this.data.staff.length,
      collectionRate: collectionRate(this.data.students),
      attendanceRate: attendanceRate(this.data.students),
      academicAverage: academicAverage(this.data.students),
      openRisks: this.data.riskSignals.length,
      modulesLive: this.data.enterpriseModules.filter((module) => module.status === "Live").length,
      complianceReady: this.data.complianceReports.filter((report) => report.status === "Ready").length
    });
  }

  async getUserByEmail(email) {
    const user = this.data.users.find((item) => item.email.toLowerCase() === String(email).toLowerCase());
    return clone(user || null);
  }

  async listUsers() {
    return clone(this.data.users.map(publicUser));
  }

  async createUser(input) {
    const duplicate = this.data.users.find((user) => user.email.toLowerCase() === input.email.toLowerCase());
    if (duplicate) {
      const error = new Error("A user with this email already exists");
      error.statusCode = 409;
      throw error;
    }

    const user = {
      id: nextId("USR", this.data.users),
      schoolId: this.data.school.id,
      name: input.name,
      email: input.email,
      passwordHash: hashPassword(input.password),
      role: input.role,
      status: "Active",
      lastLogin: null
    };
    this.data.users.unshift(user);
    await this.save();
    return clone(publicUser(user));
  }

  async updateUserStatus(userId, status) {
    const allowed = new Set(["Active", "Suspended", "Disabled"]);
    if (!allowed.has(status)) {
      const error = new Error("User status must be Active, Suspended, or Disabled");
      error.statusCode = 400;
      throw error;
    }

    const user = this.data.users.find((item) => item.id === userId);
    if (!user) return null;
    user.status = status;
    await this.save();
    return clone(publicUser(user));
  }

  async updateSchool(input) {
    const fields = [
      "name",
      "branch",
      "academicSession",
      "term",
      "currency",
      "plan",
      "region",
      "dataResidency",
      "complianceTier"
    ];
    for (const field of fields) {
      if (input[field] !== undefined && String(input[field]).trim()) {
        this.data.school[field] = String(input[field]).trim();
      }
    }
    await this.save();
    return clone(this.data.school);
  }

  async createCampus(input) {
    const campus = {
      id: nextId("CAM", this.data.campuses),
      name: input.name,
      city: input.city,
      students: Number(input.students || 0),
      staff: Number(input.staff || 0),
      status: input.status || "Operational"
    };
    this.data.campuses.unshift(campus);
    await this.save();
    return clone(campus);
  }

  async listAuditLogs() {
    return clone(this.data.auditLogs);
  }

  async appendAuditLog(input) {
    const auditLog = {
      id: nextId("AUD", this.data.auditLogs),
      actor: input.actor || "System",
      action: input.action,
      module: input.module || "Platform",
      severity: input.severity || "Info",
      ipAddress: input.ipAddress || "127.0.0.1",
      createdAt: new Date().toISOString()
    };
    this.data.auditLogs.unshift(auditLog);
    await this.save();
    return clone(auditLog);
  }

  async listEnterpriseCollection(name) {
    const allowed = new Set([
      "campuses",
      "enterpriseModules",
      "roles",
      "guardians",
      "classes",
      "subjects",
      "timetable",
      "exams",
      "results",
      "feeInvoices",
      "payrollRuns",
      "leaveRequests",
      "paymentIntegrations",
      "libraryBooks",
      "libraryLoans",
      "hostelRooms",
      "transportRoutes",
      "vehicles",
      "pickupRecords",
      "inventoryAssets",
      "procurementOrders",
      "complianceReports",
      "documents",
      "riskSignals"
    ]);
    if (name === "roles") return listRoles();
    if (!allowed.has(name)) return null;
    return clone(this.data[name] || []);
  }

  async listStudents() {
    return clone(this.data.students);
  }

  async createStudent(input) {
    const student = {
      id: nextId("STU", this.data.students),
      name: input.name,
      className: input.className,
      department: input.department,
      guardian: input.guardian,
      status: "Active",
      attendance: "present",
      score: Number(input.score || 72),
      feePaid: Number(input.feePaid || 0),
      feeDue: Number(input.feeDue || 380000),
      campusId: input.campusId || "CAM-001",
      riskLevel: "Low",
      admissionStatus: "Enrolled"
    };
    this.data.students.unshift(student);
    await this.save();
    return clone(student);
  }

  async updateAttendance(studentId, status) {
    const student = this.data.students.find((item) => item.id === studentId);
    if (!student) return null;
    student.attendance = status;
    const record = {
      id: nextId("ATT", this.data.attendanceRecords),
      studentId,
      status,
      recordedAt: new Date().toISOString()
    };
    this.data.attendanceRecords.unshift(record);
    await this.save();
    return clone({ student, record });
  }

  async listStaff() {
    return clone(this.data.staff);
  }

  async listExpenses() {
    return clone(this.data.expenses);
  }

  async listMessages() {
    return clone(this.data.messages);
  }

  async createMessage(input) {
    const message = {
      id: nextId("MSG", this.data.messages),
      channel: input.channel,
      audience: input.audience,
      body: input.body,
      time: nowTime()
    };
    this.data.messages.unshift(message);
    await this.save();
    return clone(message);
  }

  async queueFeeReminders() {
    const overdueCount = this.data.students.filter((student) => student.feePaid < student.feeDue).length;
    const message = await this.createMessage({
      channel: "SMS",
      audience: "Fee Defaulters",
      body: `${overdueCount} fee reminder${overdueCount === 1 ? "" : "s"} queued for parents.`
    });
    return {
      count: overdueCount,
      message
    };
  }
}
