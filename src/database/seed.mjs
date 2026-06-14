import { hashPassword } from "../security/passwords.mjs";

export const demoCredentials = {
  adminEmail: "admin@schoolcore.local",
  adminPassword: "Admin@12345"
};

export function createSeedData() {
  return {
    school: {
      id: "SCH-001",
      tenantCode: "schoolcore-demo",
      name: "SchoolCore Demo Academy",
      branch: "Main Campus",
      academicSession: "2025/2026",
      term: "Third Term",
      currency: "NGN",
      plan: "Enterprise",
      region: "Lagos, Nigeria",
      dataResidency: "West Africa",
      complianceTier: "Government and Private School Ready"
    },
    campuses: [
      { id: "CAM-001", name: "Main Campus", city: "Lagos", students: 1280, staff: 118, status: "Operational" },
      { id: "CAM-002", name: "Annex Campus", city: "Lekki", students: 640, staff: 54, status: "Operational" },
      { id: "CAM-003", name: "Boarding Campus", city: "Epe", students: 410, staff: 39, status: "Expansion" }
    ],
    enterpriseModules: [
      { name: "Admissions", owner: "Registrar", status: "Live", uptime: "99.98%", risk: "Low" },
      { name: "Finance", owner: "Bursar", status: "Live", uptime: "99.95%", risk: "Medium" },
      { name: "Academics", owner: "Director of Studies", status: "Live", uptime: "99.97%", risk: "Low" },
      { name: "Transport", owner: "Operations", status: "Live", uptime: "99.92%", risk: "Medium" },
      { name: "Compliance", owner: "School Admin", status: "Ready", uptime: "99.99%", risk: "Low" }
    ],
    users: [
      {
        id: "USR-001",
        schoolId: "SCH-001",
        name: "System Administrator",
        email: demoCredentials.adminEmail,
        passwordHash: hashPassword(demoCredentials.adminPassword, "schoolcore-admin-salt"),
        role: "Super Admin",
        status: "Active",
        lastLogin: "2026-05-31T08:10:00.000Z"
      },
      {
        id: "USR-002",
        schoolId: "SCH-001",
        name: "Finance Officer",
        email: "accounts@schoolcore.local",
        passwordHash: hashPassword("Finance@12345", "schoolcore-finance-salt"),
        role: "Accountant",
        status: "Active",
        lastLogin: "2026-05-30T16:25:00.000Z"
      },
      {
        id: "USR-003",
        schoolId: "SCH-001",
        name: "Class Teacher",
        email: "teacher@schoolcore.local",
        passwordHash: hashPassword("Teacher@12345", "schoolcore-teacher-salt"),
        role: "Teacher",
        status: "Active",
        lastLogin: "2026-05-31T07:45:00.000Z"
      }
    ],
    students: [
      {
        id: "STU-1024",
        name: "Adaeze Okafor",
        className: "SSS 1 Science",
        department: "Science",
        guardian: "Mrs. Amaka Musa",
        status: "Active",
        attendance: "present",
        score: 86,
        feePaid: 580000,
        feeDue: 620000,
        campusId: "CAM-001",
        riskLevel: "Low",
        admissionStatus: "Enrolled"
      },
      {
        id: "STU-1025",
        name: "Tunde Balogun",
        className: "JSS 2B",
        department: "Junior School",
        guardian: "Mr. Femi Balogun",
        status: "Active",
        attendance: "late",
        score: 74,
        feePaid: 310000,
        feeDue: 420000,
        campusId: "CAM-001",
        riskLevel: "Medium",
        admissionStatus: "Enrolled"
      },
      {
        id: "STU-1026",
        name: "Zainab Musa",
        className: "SSS 3 Commercial",
        department: "Commercial",
        guardian: "Mrs. Amaka Musa",
        status: "Scholarship",
        attendance: "present",
        score: 91,
        feePaid: 620000,
        feeDue: 620000,
        campusId: "CAM-002",
        riskLevel: "Low",
        admissionStatus: "Graduating"
      },
      {
        id: "STU-1027",
        name: "Chinedu Eze",
        className: "JSS 1A",
        department: "Junior School",
        guardian: "Mr. Kingsley Eze",
        status: "Active",
        attendance: "absent",
        score: 68,
        feePaid: 180000,
        feeDue: 380000,
        campusId: "CAM-003",
        riskLevel: "High",
        admissionStatus: "Enrolled"
      },
      {
        id: "STU-1028",
        name: "Maryam Lawal",
        className: "SSS 2 Arts",
        department: "Arts",
        guardian: "Dr. Halima Lawal",
        status: "Active",
        attendance: "present",
        score: 82,
        feePaid: 420000,
        feeDue: 520000,
        campusId: "CAM-002",
        riskLevel: "Low",
        admissionStatus: "Enrolled"
      }
    ],
    guardians: [
      { id: "PAR-001", name: "Mrs. Amaka Musa", phone: "+2348010001001", email: "amaka@example.com", linkedStudents: 2 },
      { id: "PAR-002", name: "Mr. Femi Balogun", phone: "+2348010001002", email: "femi@example.com", linkedStudents: 1 },
      { id: "PAR-003", name: "Mr. Kingsley Eze", phone: "+2348010001003", email: "kingsley@example.com", linkedStudents: 1 },
      { id: "PAR-004", name: "Dr. Halima Lawal", phone: "+2348010001004", email: "halima@example.com", linkedStudents: 1 }
    ],
    staff: [
      {
        id: "STA-201",
        name: "Grace Ibekwe",
        role: "Mathematics Teacher",
        department: "Science",
        attendance: "Present",
        payroll: "Ready",
        salary: 280000,
        campusId: "CAM-001",
        contract: "Full-time"
      },
      {
        id: "STA-202",
        name: "Samuel Nwosu",
        role: "Accountant",
        department: "Finance",
        attendance: "Present",
        payroll: "Approved",
        salary: 310000,
        campusId: "CAM-001",
        contract: "Full-time"
      },
      {
        id: "STA-203",
        name: "Ibrahim Danjuma",
        role: "Transport Manager",
        department: "Operations",
        attendance: "Late",
        payroll: "Review",
        salary: 235000,
        campusId: "CAM-003",
        contract: "Full-time"
      },
      {
        id: "STA-204",
        name: "Linda Adebayo",
        role: "English Teacher",
        department: "Arts",
        attendance: "Leave",
        payroll: "Ready",
        salary: 265000,
        campusId: "CAM-002",
        contract: "Full-time"
      }
    ],
    classes: [
      { id: "CLS-001", name: "JSS 1A", department: "Junior School", teacher: "Linda Adebayo", capacity: 45, enrolled: 39 },
      { id: "CLS-002", name: "JSS 2B", department: "Junior School", teacher: "Grace Ibekwe", capacity: 45, enrolled: 42 },
      { id: "CLS-003", name: "SSS 1 Science", department: "Science", teacher: "Grace Ibekwe", capacity: 40, enrolled: 36 },
      { id: "CLS-004", name: "SSS 2 Arts", department: "Arts", teacher: "Linda Adebayo", capacity: 38, enrolled: 34 },
      { id: "CLS-005", name: "SSS 3 Commercial", department: "Commercial", teacher: "Samuel Nwosu", capacity: 35, enrolled: 31 }
    ],
    subjects: [
      { id: "SUB-001", name: "Mathematics", department: "Science", teacher: "Grace Ibekwe", periods: 6, status: "Allocated" },
      { id: "SUB-002", name: "English Language", department: "Arts", teacher: "Linda Adebayo", periods: 5, status: "Allocated" },
      { id: "SUB-003", name: "Financial Accounting", department: "Commercial", teacher: "Samuel Nwosu", periods: 4, status: "Allocated" },
      { id: "SUB-004", name: "Basic Science", department: "Junior School", teacher: "Grace Ibekwe", periods: 4, status: "Allocated" }
    ],
    timetable: [
      { id: "TIM-001", day: "Monday", time: "08:00", className: "SSS 1 Science", subject: "Mathematics", room: "Lab 2" },
      { id: "TIM-002", day: "Tuesday", time: "10:00", className: "SSS 2 Arts", subject: "English Language", room: "A204" },
      { id: "TIM-003", day: "Wednesday", time: "11:30", className: "SSS 3 Commercial", subject: "Financial Accounting", room: "C110" }
    ],
    exams: [
      { id: "EXM-001", name: "Third Term Mathematics", className: "SSS 1 Science", date: "2026-06-10", status: "Scheduled" },
      { id: "EXM-002", name: "Junior Science Practical", className: "JSS 2B", date: "2026-06-12", status: "Draft" },
      { id: "EXM-003", name: "Mock WAEC Accounting", className: "SSS 3 Commercial", date: "2026-06-14", status: "Published" }
    ],
    results: [
      { id: "RES-001", studentId: "STU-1024", subject: "Mathematics", score: 86, grade: "A", gpa: 4.6 },
      { id: "RES-002", studentId: "STU-1025", subject: "Basic Science", score: 74, grade: "B", gpa: 3.8 },
      { id: "RES-003", studentId: "STU-1026", subject: "Financial Accounting", score: 91, grade: "A", gpa: 4.9 }
    ],
    feeInvoices: [
      { id: "INV-001", studentId: "STU-1024", title: "Third Term Fees", amount: 620000, paid: 580000, status: "Partial" },
      { id: "INV-002", studentId: "STU-1025", title: "Third Term Fees", amount: 420000, paid: 310000, status: "Partial" },
      { id: "INV-003", studentId: "STU-1026", title: "Third Term Fees", amount: 620000, paid: 620000, status: "Paid" },
      { id: "INV-004", studentId: "STU-1027", title: "Third Term Fees", amount: 380000, paid: 180000, status: "Overdue" }
    ],
    payrollRuns: [
      { id: "PAY-001", period: "May 2026", gross: 1090000, deductions: 74000, status: "Approved" },
      { id: "PAY-002", period: "June 2026", gross: 1090000, deductions: 68000, status: "Review" }
    ],
    leaveRequests: [
      { id: "LEV-001", staff: "Linda Adebayo", type: "Medical", days: 3, status: "Approved" },
      { id: "LEV-002", staff: "Ibrahim Danjuma", type: "Annual", days: 5, status: "Pending" }
    ],
    expenses: [
      { id: "EXP-501", name: "Teacher salaries", amount: 1850000, status: "Scheduled" },
      { id: "EXP-502", name: "Laboratory supplies", amount: 420000, status: "Pending" },
      { id: "EXP-503", name: "Transport maintenance", amount: 280000, status: "Approved" },
      { id: "EXP-504", name: "Library procurement", amount: 190000, status: "Review" }
    ],
    paymentIntegrations: [
      { id: "INT-001", name: "Paystack", status: "Connected", settlement: "T+1", successRate: 98.4 },
      { id: "INT-002", name: "Flutterwave", status: "Connected", settlement: "T+2", successRate: 97.9 },
      { id: "INT-003", name: "Stripe", status: "Standby", settlement: "T+3", successRate: 0 }
    ],
    messages: [
      {
        id: "MSG-901",
        channel: "SMS",
        audience: "All Parents",
        body: "Third term fee reminders have been queued.",
        time: "09:20"
      },
      {
        id: "MSG-902",
        channel: "Email",
        audience: "SSS Classes",
        body: "Exam timetable draft is ready for review.",
        time: "08:45"
      }
    ],
    libraryBooks: [
      { id: "LIB-001", title: "New General Mathematics", category: "Textbook", copies: 42, available: 35, status: "Healthy" },
      { id: "LIB-002", title: "Invisible Man", category: "Literature", copies: 18, available: 11, status: "Healthy" },
      { id: "LIB-003", title: "Chemistry Practical Guide", category: "Science", copies: 25, available: 4, status: "Reorder" }
    ],
    libraryLoans: [
      { id: "LOA-001", book: "New General Mathematics", borrower: "Adaeze Okafor", dueDate: "2026-06-05", fine: 0 },
      { id: "LOA-002", book: "Chemistry Practical Guide", borrower: "Tunde Balogun", dueDate: "2026-05-28", fine: 1500 }
    ],
    hostelRooms: [
      { id: "HOS-001", room: "A-101", block: "Senior Girls", capacity: 4, occupied: 4, status: "Full" },
      { id: "HOS-002", room: "B-204", block: "Junior Boys", capacity: 6, occupied: 5, status: "Available" },
      { id: "HOS-003", room: "C-012", block: "Medical Hold", capacity: 2, occupied: 0, status: "Reserved" }
    ],
    transportRoutes: [
      { id: "RTE-001", name: "Lekki Route", driver: "Mr. Okon", vehicle: "BUS-014", students: 32, status: "On Schedule" },
      { id: "RTE-002", name: "Yaba Route", driver: "Mrs. Bello", vehicle: "BUS-008", students: 27, status: "Delayed" },
      { id: "RTE-003", name: "Ikorodu Route", driver: "Mr. Sani", vehicle: "BUS-021", students: 41, status: "On Schedule" }
    ],
    vehicles: [
      { id: "BUS-014", plate: "LND-204-SC", capacity: 36, maintenance: "Clear" },
      { id: "BUS-008", plate: "APP-441-SC", capacity: 32, maintenance: "Due" },
      { id: "BUS-021", plate: "FKJ-118-SC", capacity: 45, maintenance: "Clear" }
    ],
    pickupRecords: [
      { id: "PIC-001", route: "Lekki Route", completed: 30, missed: 2, status: "Reconciling" },
      { id: "PIC-002", route: "Yaba Route", completed: 25, missed: 2, status: "Escalated" }
    ],
    inventoryAssets: [
      { id: "AST-001", name: "Dell Latitude Laptops", category: "ICT", quantity: 48, condition: "Good", value: 33600000 },
      { id: "AST-002", name: "Chemistry Lab Kits", category: "Laboratory", quantity: 12, condition: "Fair", value: 4800000 },
      { id: "AST-003", name: "Projectors", category: "Classroom", quantity: 18, condition: "Good", value: 7200000 }
    ],
    procurementOrders: [
      { id: "PRC-001", vendor: "STEM Supplies Ltd", item: "Microscope lenses", amount: 850000, status: "Awaiting Approval" },
      { id: "PRC-002", vendor: "Metro Books", item: "Library restock", amount: 460000, status: "Approved" }
    ],
    complianceReports: [
      { id: "CMP-001", name: "Government enrollment return", dueDate: "2026-06-18", status: "Draft", owner: "Registrar" },
      { id: "CMP-002", name: "Safeguarding incident register", dueDate: "2026-06-01", status: "Ready", owner: "Admin" },
      { id: "CMP-003", name: "Financial audit pack", dueDate: "2026-06-30", status: "Collecting Evidence", owner: "Bursar" }
    ],
    documents: [
      { id: "DOC-001", name: "Admission policy", type: "Policy", retention: "7 years", status: "Current" },
      { id: "DOC-002", name: "Staff contracts batch", type: "HR", retention: "10 years", status: "Review" },
      { id: "DOC-003", name: "WAEC registration evidence", type: "Compliance", retention: "Permanent", status: "Current" }
    ],
    auditLogs: [
      {
        id: "AUD-001",
        actor: "System Administrator",
        action: "Approved payment gateway configuration",
        module: "Finance",
        severity: "Info",
        ipAddress: "10.10.0.12",
        createdAt: "2026-05-31T08:12:00.000Z"
      },
      {
        id: "AUD-002",
        actor: "Finance Officer",
        action: "Exported outstanding fee report",
        module: "Finance",
        severity: "Review",
        ipAddress: "10.10.0.22",
        createdAt: "2026-05-31T08:40:00.000Z"
      },
      {
        id: "AUD-003",
        actor: "Class Teacher",
        action: "Updated JSS 1A attendance",
        module: "Attendance",
        severity: "Info",
        ipAddress: "10.10.0.35",
        createdAt: "2026-05-31T09:05:00.000Z"
      }
    ],
    attendanceRecords: [],
    revenue: [
      { month: "Jan", amount: 1240000 },
      { month: "Feb", amount: 1680000 },
      { month: "Mar", amount: 1420000 },
      { month: "Apr", amount: 2180000 },
      { month: "May", amount: 1940000 },
      { month: "Jun", amount: 2460000 }
    ],
    riskSignals: [
      { id: "RSK-001", title: "Fee exposure above monthly threshold", module: "Finance", severity: "Medium" },
      { id: "RSK-002", title: "Transport route delay pattern", module: "Transport", severity: "Medium" },
      { id: "RSK-003", title: "Low stock on chemistry practical guides", module: "Library", severity: "High" }
    ],
    tasks: [
      { id: "TSK-101", title: "Approve 4 pending invoices", owner: "Accountant", level: "warn" },
      { id: "TSK-102", title: "Review JSS 1A attendance gaps", owner: "Admin", level: "risk" },
      { id: "TSK-103", title: "Publish parent notice board update", owner: "Registrar", level: "good" },
      { id: "TSK-104", title: "Submit safeguarding compliance register", owner: "Admin", level: "warn" }
    ]
  };
}
