const state = {
  currentView: "dashboard",
  search: "",
  school: {
    id: "SCH-001",
    name: "SchoolCore Demo Academy",
    branch: "Main Campus",
    academicSession: "2025/2026",
    term: "Third Term",
    currency: "NGN"
  },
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
      feeDue: 620000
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
      feeDue: 420000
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
      feeDue: 620000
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
      feeDue: 380000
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
      feeDue: 520000
    }
  ],
  staff: [
    {
      name: "Grace Ibekwe",
      role: "Mathematics Teacher",
      department: "Science",
      attendance: "Present",
      payroll: "Ready",
      salary: 280000
    },
    {
      name: "Samuel Nwosu",
      role: "Accountant",
      department: "Finance",
      attendance: "Present",
      payroll: "Approved",
      salary: 310000
    },
    {
      name: "Ibrahim Danjuma",
      role: "Transport Manager",
      department: "Operations",
      attendance: "Late",
      payroll: "Review",
      salary: 235000
    },
    {
      name: "Linda Adebayo",
      role: "English Teacher",
      department: "Arts",
      attendance: "Leave",
      payroll: "Ready",
      salary: 265000
    }
  ],
  expenses: [
    { name: "Teacher salaries", amount: 1850000, status: "Scheduled" },
    { name: "Laboratory supplies", amount: 420000, status: "Pending" },
    { name: "Transport maintenance", amount: 280000, status: "Approved" },
    { name: "Library procurement", amount: 190000, status: "Review" }
  ],
  messages: [
    {
      channel: "SMS",
      audience: "All Parents",
      body: "Third term fee reminders have been queued.",
      time: "09:20"
    },
    {
      channel: "Email",
      audience: "SSS Classes",
      body: "Exam timetable draft is ready for review.",
      time: "08:45"
    }
  ],
  revenue: [
    { month: "Jan", amount: 1240000 },
    { month: "Feb", amount: 1680000 },
    { month: "Mar", amount: 1420000 },
    { month: "Apr", amount: 2180000 },
    { month: "May", amount: 1940000 },
    { month: "Jun", amount: 2460000 }
  ],
  tasks: [
    { title: "Approve 4 pending invoices", owner: "Accountant", level: "warn" },
    { title: "Review JSS 1A attendance gaps", owner: "Admin", level: "risk" },
    { title: "Publish parent notice board update", owner: "Registrar", level: "good" }
  ],
  session: null,
  campuses: [],
  enterpriseModules: [],
  users: [],
  roles: [],
  guardians: [],
  classes: [],
  subjects: [],
  timetable: [],
  exams: [],
  results: [],
  feeInvoices: [],
  payrollRuns: [],
  leaveRequests: [],
  paymentIntegrations: [],
  libraryBooks: [],
  libraryLoans: [],
  hostelRooms: [],
  transportRoutes: [],
  vehicles: [],
  pickupRecords: [],
  inventoryAssets: [],
  procurementOrders: [],
  complianceReports: [],
  documents: [],
  auditLogs: [],
  riskSignals: []
};

let apiReady = false;

const titles = {
  dashboard: ["Operations", "Dashboard"],
  students: ["Admissions", "Student Management"],
  staff: ["Human Resources", "Staff Management"],
  attendance: ["Register", "Attendance Tracking"],
  finance: ["Payments", "Financial Management"],
  parents: ["Portal", "Parent & Guardian Portal"],
  communications: ["Broadcast", "Communication System"],
  academics: ["Academic Office", "Enterprise Academic Management"],
  library: ["Library", "Catalog & Circulation"],
  logistics: ["Operations", "Hostel & Transport"],
  inventory: ["Procurement", "Inventory Management"],
  security: ["Governance", "Security & Access Control"],
  compliance: ["Governance", "Compliance Reporting"],
  setup: ["Enterprise", "School Setup"]
};

const formatMoney = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0
});

const el = (selector) => document.querySelector(selector);
const els = (selector) => Array.from(document.querySelectorAll(selector));

const api = {
  async request(path, options = {}) {
    const response = await fetch(path, {
      ...options,
      headers: {
        "content-type": "application/json",
        ...(state.session?.token ? { authorization: `Bearer ${state.session.token}` } : {}),
        ...(options.headers || {})
      }
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(payload.error || `Request failed with status ${response.status}`);
    }
    return payload;
  },
  bootstrap() {
    return this.request("/api/bootstrap");
  },
  login(email, password) {
    return this.request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
  },
  createStudent(student) {
    return this.request("/api/students", {
      method: "POST",
      body: JSON.stringify(student)
    });
  },
  updateAttendance(studentId, status) {
    return this.request(`/api/attendance/${encodeURIComponent(studentId)}`, {
      method: "PATCH",
      body: JSON.stringify({ status })
    });
  },
  createMessage(message) {
    return this.request("/api/messages", {
      method: "POST",
      body: JSON.stringify(message)
    });
  },
  queueFeeReminders() {
    return this.request("/api/reminders/fees", {
      method: "POST",
      body: JSON.stringify({})
    });
  },
  createUser(user) {
    return this.request("/api/users", {
      method: "POST",
      body: JSON.stringify(user)
    });
  },
  updateUserStatus(userId, status) {
    return this.request(`/api/users/${encodeURIComponent(userId)}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status })
    });
  },
  updateSchool(school) {
    return this.request("/api/school", {
      method: "PATCH",
      body: JSON.stringify(school)
    });
  },
  createCampus(campus) {
    return this.request("/api/campuses", {
      method: "POST",
      body: JSON.stringify(campus)
    });
  }
};

function initials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function statusBadge(status) {
  const key = status.toLowerCase();
  let tone = "";
  if (["active", "present", "paid", "approved", "ready", "scheduled", "scholarship", "healthy", "live", "low", "clear", "current", "on schedule"].includes(key)) {
    tone = "good";
  }
  if (["late", "partial", "pending", "review", "medium", "draft", "available", "awaiting approval", "collecting evidence", "standby", "due", "reconciling"].includes(key)) {
    tone = "warn";
  }
  if (["absent", "overdue", "leave", "high", "reorder", "full", "delayed", "escalated"].includes(key)) {
    tone = "risk";
  }
  return `<span class="badge ${tone}">${status}</span>`;
}

function feeStatus(student) {
  if (student.feePaid >= student.feeDue) return "Paid";
  if (student.feePaid > student.feeDue * 0.45) return "Partial";
  return "Overdue";
}

function getFilteredStudents() {
  const term = state.search.trim().toLowerCase();
  if (!term) return state.students;
  return state.students.filter((student) => {
    return [student.name, student.className, student.guardian, student.department, student.id]
      .join(" ")
      .toLowerCase()
      .includes(term);
  });
}

function getFilteredStaff() {
  const term = state.search.trim().toLowerCase();
  if (!term) return state.staff;
  return state.staff.filter((person) => {
    return [person.name, person.role, person.department].join(" ").toLowerCase().includes(term);
  });
}

function showToast(message) {
  const toast = el("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2400);
}

function showLogin(message = "") {
  el("#authScreen").classList.remove("hidden");
  el("#appShell").classList.add("locked");
  el("#authError").textContent = message;
  el("#loginForm input[name='email']").focus();
}

function showApp() {
  el("#authScreen").classList.add("hidden");
  el("#appShell").classList.remove("locked");
  el("#authError").textContent = "";
}

function hydrateState(payload) {
  state.school = payload.school || state.school;
  state.campuses = payload.campuses || state.campuses;
  state.enterpriseModules = payload.enterpriseModules || state.enterpriseModules;
  state.users = payload.users || state.users;
  state.roles = payload.roles || state.roles;
  state.students = payload.students || state.students;
  state.guardians = payload.guardians || state.guardians;
  state.staff = payload.staff || state.staff;
  state.classes = payload.classes || state.classes;
  state.subjects = payload.subjects || state.subjects;
  state.timetable = payload.timetable || state.timetable;
  state.exams = payload.exams || state.exams;
  state.results = payload.results || state.results;
  state.feeInvoices = payload.feeInvoices || state.feeInvoices;
  state.payrollRuns = payload.payrollRuns || state.payrollRuns;
  state.leaveRequests = payload.leaveRequests || state.leaveRequests;
  state.expenses = payload.expenses || state.expenses;
  state.paymentIntegrations = payload.paymentIntegrations || state.paymentIntegrations;
  state.messages = payload.messages || state.messages;
  state.libraryBooks = payload.libraryBooks || state.libraryBooks;
  state.libraryLoans = payload.libraryLoans || state.libraryLoans;
  state.hostelRooms = payload.hostelRooms || state.hostelRooms;
  state.transportRoutes = payload.transportRoutes || state.transportRoutes;
  state.vehicles = payload.vehicles || state.vehicles;
  state.pickupRecords = payload.pickupRecords || state.pickupRecords;
  state.inventoryAssets = payload.inventoryAssets || state.inventoryAssets;
  state.procurementOrders = payload.procurementOrders || state.procurementOrders;
  state.complianceReports = payload.complianceReports || state.complianceReports;
  state.documents = payload.documents || state.documents;
  state.auditLogs = payload.auditLogs || state.auditLogs;
  state.revenue = payload.revenue || state.revenue;
  state.riskSignals = payload.riskSignals || state.riskSignals;
  state.tasks = payload.tasks || state.tasks;
}

async function refreshBootstrap() {
  hydrateState(await api.bootstrap());
  renderAll();
}

function localCreateStudent(input) {
  const nextId = `STU-${1024 + state.students.length}`;
  const student = {
    id: nextId,
    name: input.name,
    className: input.className,
    department: input.department,
    guardian: input.guardian,
    status: "Active",
    attendance: "present",
    score: 72,
    feePaid: 0,
    feeDue: 380000,
    campusId: "CAM-001",
    riskLevel: "Low",
    admissionStatus: "Enrolled"
  };
  state.students.unshift(student);
  return student;
}

function localCreateMessage(input) {
  const message = {
    id: `MSG-${901 + state.messages.length}`,
    channel: input.channel,
    audience: input.audience,
    body: input.body,
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  };
  state.messages.unshift(message);
  return message;
}

function localQueueFeeReminders() {
  const overdueCount = state.students.filter((student) => feeStatus(student) !== "Paid").length;
  localCreateMessage({
    channel: "SMS",
    audience: "Fee Defaulters",
    body: `${overdueCount} fee reminder${overdueCount === 1 ? "" : "s"} queued for parents.`
  });
  return overdueCount;
}

function setView(view) {
  state.currentView = view;
  const [eyebrow, title] = titles[view] || titles.dashboard;
  el("#eyebrow").textContent = eyebrow;
  el("#viewTitle").textContent = title;

  els("[data-view-panel]").forEach((panel) => {
    panel.classList.toggle("active", panel.dataset.viewPanel === view);
  });
  els(".nav-item").forEach((item) => {
    item.classList.toggle("active", item.dataset.view === view);
  });
  document.body.classList.remove("nav-open");
}

function renderKpis() {
  const presentCount = state.students.filter((student) => student.attendance === "present").length;
  const collection = state.students.reduce((sum, student) => sum + student.feePaid, 0);
  const due = state.students.reduce((sum, student) => sum + student.feeDue, 0);
  const staffPresent = state.staff.filter((person) => person.attendance === "Present").length;
  const items = [
    {
      label: "Students",
      value: state.students.length,
      note: "Registered across active classes",
      tone: "teal",
      icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 9a8 8 0 0 1 16 0H4Z"
    },
    {
      label: "Fee Collection",
      value: `${Math.round((collection / due) * 100)}%`,
      note: `${formatMoney.format(collection)} received`,
      tone: "amber",
      icon: "M4 5h16v14H4V5Zm3 4h10V7H7v2Zm0 4h5v-2H7v2Zm0 4h10v-2H7v2Z"
    },
    {
      label: "Attendance",
      value: `${Math.round((presentCount / state.students.length) * 100)}%`,
      note: `${presentCount} students present today`,
      tone: "blue",
      icon: "M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2Z"
    },
    {
      label: "Staff Present",
      value: `${staffPresent}/${state.staff.length}`,
      note: "Teacher and operations register",
      tone: "coral",
      icon: "M8 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm8.5 0a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2 21a6 6 0 0 1 12 0H2Z"
    }
  ];

  el("#kpiGrid").innerHTML = items
    .map(
      (item) => `
        <article class="kpi-card">
          <div class="kpi-top">
            <span>${item.label}</span>
            <div class="kpi-icon ${item.tone}" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="${item.icon}"></path></svg>
            </div>
          </div>
          <strong>${item.value}</strong>
          <small>${item.note}</small>
        </article>
      `
    )
    .join("");
}

function renderRevenueChart() {
  const max = Math.max(...state.revenue.map((item) => item.amount));
  el("#revenueChart").innerHTML = state.revenue
    .map((item) => {
      const height = Math.max(18, Math.round((item.amount / max) * 100));
      return `
        <div class="bar" title="${item.month}: ${formatMoney.format(item.amount)}">
          <div class="bar-fill" style="height:${height}%"></div>
          <div class="bar-label">${item.month}</div>
        </div>
      `;
    })
    .join("");
}

function renderAttendanceSummary() {
  const counts = state.students.reduce(
    (summary, student) => {
      summary[student.attendance] += 1;
      return summary;
    },
    { present: 0, late: 0, absent: 0 }
  );
  const presentPercent = Math.round((counts.present / state.students.length) * 100);
  const ring = el("#attendanceRing");
  ring.style.setProperty("--percent", presentPercent);
  ring.querySelector("span").textContent = `${presentPercent}%`;
  el("#attendanceSummary").innerHTML = [
    ["Present", counts.present, "good"],
    ["Late", counts.late, "warn"],
    ["Absent", counts.absent, "risk"]
  ]
    .map(
      ([label, value, tone]) => `
        <div class="summary-row">
          <div>
            <p class="row-title">${label}</p>
            <p class="row-meta">${value} student${value === 1 ? "" : "s"}</p>
          </div>
          <span class="badge ${tone}">${value}</span>
        </div>
      `
    )
    .join("");
}

function renderPerformance() {
  const groups = state.students.reduce((acc, student) => {
    acc[student.className] ||= [];
    acc[student.className].push(student.score);
    return acc;
  }, {});
  const rows = Object.entries(groups).map(([className, scores]) => ({
    className,
    average: Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length)
  }));

  el("#performanceList").innerHTML = rows
    .map(
      (row) => `
        <div class="performance-row">
          <div>
            <p class="row-title">${row.className}</p>
            <p class="row-meta">Continuous assessment average</p>
          </div>
          <span class="badge ${row.average >= 80 ? "good" : row.average >= 70 ? "warn" : "risk"}">${row.average}%</span>
        </div>
      `
    )
    .join("");
}

function renderTasks() {
  el("#taskList").innerHTML = state.tasks
    .map(
      (task) => `
        <div class="task-row">
          <div>
            <p class="row-title">${task.title}</p>
            <p class="row-meta">${task.owner}</p>
          </div>
          <span class="badge ${task.level}">${task.level}</span>
        </div>
      `
    )
    .join("");
}

function renderStudents() {
  const rows = getFilteredStudents();
  el("#studentTable").innerHTML = rows
    .map(
      (student) => `
        <tr>
          <td>
            <div class="person-cell">
              <span class="mini-avatar">${initials(student.name)}</span>
              <div>
                <strong>${student.name}</strong>
                <p class="row-meta">${student.id} - ${student.department}</p>
              </div>
            </div>
          </td>
          <td>${student.className}</td>
          <td>${student.guardian}</td>
          <td>${statusBadge(student.status)}</td>
          <td>${statusBadge(student.attendance[0].toUpperCase() + student.attendance.slice(1))}</td>
        </tr>
      `
    )
    .join("");
}

function renderStaff() {
  el("#staffList").innerHTML = getFilteredStaff()
    .map(
      (person) => `
        <div class="staff-row">
          <div class="person-cell">
            <span class="mini-avatar">${initials(person.name)}</span>
            <div>
              <p class="row-title">${person.name}</p>
              <p class="row-meta">${person.role} - ${person.department}</p>
            </div>
          </div>
          ${statusBadge(person.attendance)}
        </div>
      `
    )
    .join("");

  el("#payrollList").innerHTML = state.staff
    .map(
      (person) => `
        <div class="payroll-row">
          <div>
            <p class="row-title">${person.name}</p>
            <p class="row-meta">${formatMoney.format(person.salary)} monthly salary</p>
          </div>
          ${statusBadge(person.payroll)}
        </div>
      `
    )
    .join("");
}

function renderAttendanceList() {
  const classFilter = el("#attendanceClass").value;
  const rows = state.students.filter((student) => {
    return classFilter === "All Classes" || student.className === classFilter;
  });

  el("#attendanceList").innerHTML = rows
    .map(
      (student) => `
        <div class="attendance-row">
          <div class="person-cell">
            <span class="mini-avatar">${initials(student.name)}</span>
            <div>
              <p class="row-title">${student.name}</p>
              <p class="row-meta">${student.className}</p>
            </div>
          </div>
          <div class="status-controls" aria-label="Attendance controls for ${student.name}">
            ${["present", "late", "absent"]
              .map(
                (status) => `
                  <button class="status-button ${student.attendance === status ? `active ${status}` : ""}"
                    data-attendance-id="${student.id}"
                    data-attendance-status="${status}"
                    aria-label="Mark ${student.name} ${status}">
                    ${status[0].toUpperCase()}
                  </button>
                `
              )
              .join("")}
          </div>
        </div>
      `
    )
    .join("");
}

function renderInvoices() {
  el("#invoiceList").innerHTML = state.students
    .map((student) => {
      const status = feeStatus(student);
      const balance = Math.max(student.feeDue - student.feePaid, 0);
      return `
        <div class="invoice-row">
          <div>
            <p class="row-title">${student.name}</p>
            <p class="row-meta">${student.className} - Balance ${formatMoney.format(balance)}</p>
          </div>
          ${statusBadge(status)}
        </div>
      `;
    })
    .join("");

  el("#expenseList").innerHTML = state.expenses
    .map(
      (expense) => `
        <div class="expense-row">
          <div>
            <p class="row-title">${expense.name}</p>
            <p class="row-meta">${formatMoney.format(expense.amount)}</p>
          </div>
          ${statusBadge(expense.status)}
        </div>
      `
    )
    .join("");
}

function renderParents() {
  const linked = state.students.filter((student) => student.guardian === "Mrs. Amaka Musa");
  el("#parentStudentList").innerHTML = linked
    .map(
      (student) => `
        <div class="student-card">
          <div>
            <p class="row-title">${student.name}</p>
            <p class="row-meta">${student.className} - Score ${student.score}%</p>
          </div>
          ${statusBadge(feeStatus(student))}
        </div>
      `
    )
    .join("");

  el("#parentMessages").innerHTML = state.messages
    .slice(0, 3)
    .map(
      (message) => `
        <div class="message-row">
          <div>
            <p class="row-title">${message.channel} to ${message.audience}</p>
            <p class="row-meta">${message.body}</p>
          </div>
          <span class="badge">${message.time}</span>
        </div>
      `
    )
    .join("");
}

function renderMessages() {
  el("#queuedMessages").innerHTML = state.messages
    .map(
      (message) => `
        <div class="message-row">
          <div>
            <p class="row-title">${message.channel} - ${message.audience}</p>
            <p class="row-meta">${message.body}</p>
          </div>
          <span class="badge">${message.time}</span>
        </div>
      `
    )
    .join("");
}

function renderDataList(selector, items, rowBuilder, emptyText = "No records yet") {
  const target = el(selector);
  if (!target) return;
  target.innerHTML = items.length
    ? items.map(rowBuilder).join("")
    : `<div class="data-row"><p class="row-meta">${emptyText}</p></div>`;
}

function renderEnterpriseModules() {
  const liveCount = state.enterpriseModules.filter((module) => module.status === "Live").length;
  const risks = state.riskSignals.length;
  const campuses = state.campuses.length;
  if (!state.tasks.some((task) => task.id === "ENT-STATUS")) {
    state.tasks = [
      {
        id: "ENT-STATUS",
        title: `${liveCount}/${state.enterpriseModules.length || 0} enterprise modules live across ${campuses} campuses`,
        owner: `${risks} risk signals`,
        level: risks > 2 ? "warn" : "good"
      },
      ...state.tasks
    ];
  }
}

function renderAcademics() {
  renderDataList("#subjectList", state.subjects, (subject) => `
    <div class="data-row">
      <div>
        <p class="row-title">${subject.name}</p>
        <p class="row-meta">${subject.department} - ${subject.teacher} - ${subject.periods} periods</p>
      </div>
      ${statusBadge(subject.status)}
    </div>
  `);

  renderDataList("#timetableList", state.timetable, (slot) => `
    <div class="data-row">
      <div>
        <p class="row-title">${slot.day} ${slot.time}</p>
        <p class="row-meta">${slot.className} - ${slot.subject} - ${slot.room}</p>
      </div>
      <span class="badge good">Scheduled</span>
    </div>
  `);

  renderDataList("#examList", state.exams, (exam) => `
    <div class="data-row">
      <div>
        <p class="row-title">${exam.name}</p>
        <p class="row-meta">${exam.className} - ${exam.date}</p>
      </div>
      ${statusBadge(exam.status)}
    </div>
  `);
}

function renderLibrary() {
  renderDataList("#libraryBookList", state.libraryBooks, (book) => `
    <div class="data-row">
      <div>
        <p class="row-title">${book.title}</p>
        <p class="row-meta">${book.category} - ${book.available}/${book.copies} available</p>
      </div>
      ${statusBadge(book.status)}
    </div>
  `);

  renderDataList("#libraryLoanList", state.libraryLoans, (loan) => `
    <div class="data-row">
      <div>
        <p class="row-title">${loan.book}</p>
        <p class="row-meta">${loan.borrower} - Due ${loan.dueDate}</p>
      </div>
      <span class="badge ${loan.fine > 0 ? "risk" : "good"}">${formatMoney.format(loan.fine)}</span>
    </div>
  `);
}

function renderLogistics() {
  renderDataList("#routeList", state.transportRoutes, (route) => `
    <div class="data-row">
      <div>
        <p class="row-title">${route.name}</p>
        <p class="row-meta">${route.driver} - ${route.vehicle} - ${route.students} students</p>
      </div>
      ${statusBadge(route.status)}
    </div>
  `);

  renderDataList("#hostelList", state.hostelRooms, (room) => `
    <div class="data-row">
      <div>
        <p class="row-title">${room.block} ${room.room}</p>
        <p class="row-meta">${room.occupied}/${room.capacity} occupied</p>
      </div>
      ${statusBadge(room.status)}
    </div>
  `);

  renderDataList("#pickupList", state.pickupRecords, (pickup) => `
    <div class="data-row">
      <div>
        <p class="row-title">${pickup.route}</p>
        <p class="row-meta">${pickup.completed} completed - ${pickup.missed} missed</p>
      </div>
      ${statusBadge(pickup.status)}
    </div>
  `);
}

function renderInventory() {
  renderDataList("#assetList", state.inventoryAssets, (asset) => `
    <div class="data-row">
      <div>
        <p class="row-title">${asset.name}</p>
        <p class="row-meta">${asset.category} - ${asset.quantity} units - ${asset.condition}</p>
      </div>
      <span class="badge">${formatMoney.format(asset.value)}</span>
    </div>
  `);

  renderDataList("#procurementList", state.procurementOrders, (order) => `
    <div class="data-row">
      <div>
        <p class="row-title">${order.item}</p>
        <p class="row-meta">${order.vendor} - ${formatMoney.format(order.amount)}</p>
      </div>
      ${statusBadge(order.status)}
    </div>
  `);
}

function renderSecurity() {
  renderDataList("#userList", state.users, (user) => `
    <div class="data-row">
      <div>
        <p class="row-title">${user.name}</p>
        <p class="row-meta">${user.email} - ${user.role}</p>
      </div>
      <button class="text-button" data-user-id="${user.id}" data-user-status="${user.status === "Active" ? "Suspended" : "Active"}">
        ${user.status}
      </button>
    </div>
  `);

  renderDataList("#roleList", state.roles, (role) => `
    <div class="data-row">
      <div>
        <p class="row-title">${role.role}</p>
        <p class="row-meta">${role.permissions.includes("*") ? "All permissions" : `${role.permissions.length} permissions`}</p>
      </div>
      <span class="badge good">RBAC</span>
    </div>
  `);

  renderDataList("#auditList", state.auditLogs.slice(0, 8), (log) => `
    <div class="data-row">
      <div>
        <p class="row-title">${log.action}</p>
        <p class="row-meta">${log.actor} - ${log.module} - ${new Date(log.createdAt).toLocaleString()}</p>
      </div>
      ${statusBadge(log.severity)}
    </div>
  `);

  renderDataList("#riskList", state.riskSignals, (risk) => `
    <div class="data-row">
      <div>
        <p class="row-title">${risk.title}</p>
        <p class="row-meta">${risk.module}</p>
      </div>
      ${statusBadge(risk.severity)}
    </div>
  `);
}

function renderCompliance() {
  renderDataList("#complianceList", state.complianceReports, (report) => `
    <div class="data-row">
      <div>
        <p class="row-title">${report.name}</p>
        <p class="row-meta">${report.owner} - Due ${report.dueDate}</p>
      </div>
      ${statusBadge(report.status)}
    </div>
  `);

  renderDataList("#documentList", state.documents, (document) => `
    <div class="data-row">
      <div>
        <p class="row-title">${document.name}</p>
        <p class="row-meta">${document.type} - Retention ${document.retention}</p>
      </div>
      ${statusBadge(document.status)}
    </div>
  `);
}

function renderSchoolContext() {
  el("#currentTermText").textContent = `${state.school.academicSession} ${state.school.term}`;
  el("#branchText").textContent = `Branch: ${state.school.branch}`;
}

function renderRoleOptions() {
  const select = el("#newUserRole");
  if (!select) return;
  select.innerHTML = state.roles
    .map((role) => `<option value="${role.role}">${role.role}</option>`)
    .join("");
}

function renderSetup() {
  renderSchoolContext();
  renderRoleOptions();

  const schoolForm = el("#schoolForm");
  if (schoolForm) {
    for (const [key, value] of Object.entries(state.school)) {
      const field = schoolForm.elements.namedItem(key);
      if (field) field.value = value || "";
    }
  }

  renderDataList("#campusList", state.campuses, (campus) => `
    <div class="data-row">
      <div>
        <p class="row-title">${campus.name}</p>
        <p class="row-meta">${campus.city} - ${campus.students} students - ${campus.staff} staff</p>
      </div>
      ${statusBadge(campus.status)}
    </div>
  `);
}

function renderAll() {
  renderEnterpriseModules();
  renderSchoolContext();
  renderKpis();
  renderRevenueChart();
  renderAttendanceSummary();
  renderPerformance();
  renderTasks();
  renderStudents();
  renderStaff();
  renderAttendanceList();
  renderInvoices();
  renderParents();
  renderMessages();
  renderAcademics();
  renderLibrary();
  renderLogistics();
  renderInventory();
  renderSecurity();
  renderCompliance();
  renderSetup();
}

function bindEvents() {
  el("#loginForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    el("#authError").textContent = "";
    try {
      const session = await api.login(data.get("email").trim(), data.get("password"));
      state.session = session;
      sessionStorage.setItem("schoolcore.session", JSON.stringify(session));
      apiReady = true;
      await refreshBootstrap();
      showApp();
      showToast(`Welcome, ${session.user.name}`);
    } catch (error) {
      state.session = null;
      sessionStorage.removeItem("schoolcore.session");
      showLogin(error.message);
    }
  });

  el("#logoutButton").addEventListener("click", () => {
    state.session = null;
    apiReady = false;
    sessionStorage.removeItem("schoolcore.session");
    showLogin("Signed out");
  });

  el("#moduleNav").addEventListener("click", (event) => {
    const button = event.target.closest("[data-view]");
    if (button) setView(button.dataset.view);
  });

  els("[data-view-jump]").forEach((button) => {
    button.addEventListener("click", () => setView(button.dataset.viewJump));
  });

  el("#menuToggle").addEventListener("click", () => {
    document.body.classList.toggle("nav-open");
  });

  el("#dismissAlert").addEventListener("click", () => {
    el("#alertStrip").style.display = "none";
    showToast("Alert dismissed");
  });

  el("#noticeButton").addEventListener("click", () => {
    setView("communications");
    showToast("Opened notification center");
  });

  el("#roleSelect").addEventListener("change", (event) => {
    const role = event.target.value;
    if (role === "Parent") {
      setView("parents");
    }
    showToast(`${role} workspace active`);
  });

  el("#globalSearch").addEventListener("input", (event) => {
    state.search = event.target.value;
    renderStudents();
    renderStaff();
  });

  el("#openStudentForm").addEventListener("click", () => {
    el("#studentForm input[name='name']").focus();
  });

  el("#studentForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const input = {
      name: data.get("name").trim(),
      className: data.get("className"),
      department: data.get("department"),
      guardian: data.get("guardian").trim()
    };

    try {
      if (apiReady) {
        const student = await api.createStudent(input);
        state.students.unshift(student);
      } else {
        localCreateStudent(input);
      }
      event.currentTarget.reset();
      renderAll();
      showToast("Student record saved");
    } catch (error) {
      showToast(error.message);
    }
  });

  el("#attendanceClass").addEventListener("change", renderAttendanceList);

  el("#attendanceList").addEventListener("click", async (event) => {
    const button = event.target.closest("[data-attendance-id]");
    if (!button) return;
    const student = state.students.find((item) => item.id === button.dataset.attendanceId);
    const status = button.dataset.attendanceStatus;

    try {
      if (apiReady) {
        const result = await api.updateAttendance(student.id, status);
        Object.assign(student, result.student);
      } else {
        student.attendance = status;
      }
      renderAll();
      showToast(`${student.name} marked ${student.attendance}`);
    } catch (error) {
      showToast(error.message);
    }
  });

  el("#sendReminders").addEventListener("click", async () => {
    try {
      if (apiReady) {
        const result = await api.queueFeeReminders();
        state.messages.unshift(result.message);
      } else {
        localQueueFeeReminders();
      }
      renderMessages();
      renderParents();
      showToast("Fee reminders queued");
    } catch (error) {
      showToast(error.message);
    }
  });

  el("#messageForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const input = {
      channel: data.get("channel"),
      audience: data.get("audience"),
      body: data.get("body").trim()
    };

    try {
      const message = apiReady ? await api.createMessage(input) : localCreateMessage(input);
      if (apiReady) state.messages.unshift(message);
      event.currentTarget.reset();
      renderMessages();
      renderParents();
      showToast("Message queued");
    } catch (error) {
      showToast(error.message);
    }
  });

  el("#userForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const input = {
      name: data.get("name").trim(),
      email: data.get("email").trim(),
      role: data.get("role"),
      password: data.get("password")
    };

    try {
      const user = await api.createUser(input);
      state.users.unshift(user);
      event.currentTarget.reset();
      renderSecurity();
      showToast("User account created");
    } catch (error) {
      showToast(error.message);
    }
  });

  el("#userList").addEventListener("click", async (event) => {
    const button = event.target.closest("[data-user-id]");
    if (!button) return;
    try {
      const user = await api.updateUserStatus(button.dataset.userId, button.dataset.userStatus);
      const index = state.users.findIndex((item) => item.id === user.id);
      if (index >= 0) state.users[index] = user;
      renderSecurity();
      showToast("User status updated");
    } catch (error) {
      showToast(error.message);
    }
  });

  el("#schoolForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const input = Object.fromEntries(data.entries());
    try {
      state.school = await api.updateSchool(input);
      renderSetup();
      showToast("School setup saved");
    } catch (error) {
      showToast(error.message);
    }
  });

  el("#campusForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const input = {
      name: data.get("name").trim(),
      city: data.get("city").trim()
    };
    try {
      const campus = await api.createCampus(input);
      state.campuses.unshift(campus);
      event.currentTarget.reset();
      renderSetup();
      showToast("Campus added");
    } catch (error) {
      showToast(error.message);
    }
  });
}

async function init() {
  bindEvents();
  try {
    const cached = sessionStorage.getItem("schoolcore.session");
    if (cached) {
      state.session = JSON.parse(cached);
    }
    if (!state.session?.token) {
      showLogin();
      return;
    }
    try {
      hydrateState(await api.bootstrap());
    } catch (error) {
      sessionStorage.removeItem("schoolcore.session");
      state.session = null;
      showLogin("Please sign in again");
      return;
    }
    apiReady = true;
    renderAll();
    showApp();
  } catch {
    apiReady = false;
    showLogin();
    return;
  }
}

init();
