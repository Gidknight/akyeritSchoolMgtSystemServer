import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadConfig } from "./src/config.mjs";
import { createStore } from "./src/database/index.mjs";
import { verifyPassword } from "./src/security/passwords.mjs";
import { createToken, verifyToken } from "./src/security/tokens.mjs";
import { hasPermission, listRoles } from "./src/security/rbac.mjs";

const root = path.dirname(fileURLToPath(import.meta.url));
const config = loadConfig(root);
const store = await createStore(config);
const port = config.port;
const host = config.host;

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml; charset=utf-8"
};
const publicFiles = new Set(["/index.html", "/styles.css", "/app.js"]);

function setSecurityHeaders(res) {
  res.setHeader("x-content-type-options", "nosniff");
  res.setHeader("x-frame-options", "DENY");
  res.setHeader("referrer-policy", "strict-origin-when-cross-origin");
  res.setHeader("permissions-policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader("content-security-policy", "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; img-src 'self' data:; connect-src 'self'");
}

function resolveRequest(url) {
  const pathname = decodeURIComponent(new URL(url, `http://${host}:${port}`).pathname);
  const requested = pathname === "/" ? "/index.html" : pathname;
  if (!publicFiles.has(requested)) return null;
  const target = path.resolve(root, `.${requested}`);
  if (!target.startsWith(root)) return null;
  return target;
}

async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 1024 * 1024) {
      const error = new Error("Request body is too large");
      error.statusCode = 413;
      throw error;
    }
    chunks.push(chunk);
  }
  const body = Buffer.concat(chunks).toString("utf8");
  if (!body.trim()) return {};
  return JSON.parse(body);
}

function sendJson(res, statusCode, payload) {
  setSecurityHeaders(res);
  res.writeHead(statusCode, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

function sendError(res, statusCode, message, details) {
  sendJson(res, statusCode, {
    error: message,
    details
  });
}

function requireFields(body, fields) {
  const missing = fields.filter((field) => !String(body[field] || "").trim());
  if (missing.length) {
    const error = new Error(`Missing required field${missing.length === 1 ? "" : "s"}: ${missing.join(", ")}`);
    error.statusCode = 400;
    throw error;
  }
}

function validateAttendance(status) {
  const allowed = ["present", "late", "absent"];
  if (!allowed.includes(status)) {
    const error = new Error("Attendance status must be present, late, or absent");
    error.statusCode = 400;
    throw error;
  }
}

function validateRole(role) {
  const allowedRoles = new Set(listRoles().map((item) => item.role));
  if (!allowedRoles.has(role)) {
    const error = new Error("Unsupported user role");
    error.statusCode = 400;
    throw error;
  }
}

function validateUserStatus(status) {
  const allowedStatuses = new Set(["Active", "Suspended", "Disabled"]);
  if (!allowedStatuses.has(status)) {
    const error = new Error("User status must be Active, Suspended, or Disabled");
    error.statusCode = 400;
    throw error;
  }
}

function getIpAddress(req) {
  return String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "127.0.0.1").split(",")[0].trim();
}

function getBearerToken(req) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme?.toLowerCase() !== "bearer") return "";
  return token || "";
}

function getSession(req) {
  const claims = verifyToken(getBearerToken(req), config.jwtSecret);
  if (!claims) return null;
  return {
    id: claims.sub,
    name: claims.name,
    email: claims.email,
    role: claims.role,
    schoolId: claims.schoolId
  };
}

function requireSession(req, permission) {
  const session = getSession(req);
  if (!session) {
    const error = new Error("Authentication required");
    error.statusCode = 401;
    throw error;
  }
  if (permission && !hasPermission(session.role, permission)) {
    const error = new Error("Permission denied");
    error.statusCode = 403;
    throw error;
  }
  return session;
}

async function handleApi(req, res, url) {
  const { pathname } = url;

  if (req.method === "GET" && pathname === "/api/health") {
    sendJson(res, 200, await store.health());
    return true;
  }

  if (req.method === "POST" && pathname === "/api/auth/login") {
    const body = await readJson(req);
    requireFields(body, ["email", "password"]);
    const user = await store.getUserByEmail(body.email);
    if (!user || !verifyPassword(body.password, user.passwordHash) || user.status !== "Active") {
      sendError(res, 401, "Invalid credentials");
      return true;
    }
    const token = createToken(
      {
        sub: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        schoolId: user.schoolId
      },
      config.jwtSecret,
      config.sessionTtlSeconds
    );
    await store.appendAuditLog({
      actor: user.name,
      action: "Signed in to enterprise console",
      module: "Security",
      ipAddress: getIpAddress(req)
    });
    const { passwordHash, ...safeUser } = user;
    sendJson(res, 200, { token, user: safeUser });
    return true;
  }

  if (req.method === "GET" && pathname === "/api/bootstrap") {
    requireSession(req, "dashboard.view");
    sendJson(res, 200, await store.getBootstrap());
    return true;
  }

  if (req.method === "GET" && pathname === "/api/enterprise/overview") {
    requireSession(req, "dashboard.view");
    sendJson(res, 200, await store.getEnterpriseOverview());
    return true;
  }

  if (req.method === "GET" && pathname === "/api/audit-logs") {
    requireSession(req, "security.view");
    sendJson(res, 200, await store.listAuditLogs());
    return true;
  }

  if (req.method === "GET" && pathname === "/api/users") {
    requireSession(req, "security.view");
    sendJson(res, 200, await store.listUsers());
    return true;
  }

  if (req.method === "POST" && pathname === "/api/users") {
    const session = requireSession(req, "security.manage");
    const body = await readJson(req);
    requireFields(body, ["name", "email", "role", "password"]);
    validateRole(body.role);
    const user = await store.createUser(body);
    await store.appendAuditLog({
      actor: session.name,
      action: `Created ${user.role} account for ${user.name}`,
      module: "Security",
      ipAddress: getIpAddress(req)
    });
    sendJson(res, 201, user);
    return true;
  }

  if (req.method === "PATCH" && pathname.startsWith("/api/users/") && pathname.endsWith("/status")) {
    const session = requireSession(req, "security.manage");
    const userId = pathname.split("/")[3];
    const body = await readJson(req);
    requireFields(body, ["status"]);
    validateUserStatus(body.status);
    const user = await store.updateUserStatus(userId, body.status);
    if (!user) {
      sendError(res, 404, "User not found");
      return true;
    }
    await store.appendAuditLog({
      actor: session.name,
      action: `Changed ${user.name} account status to ${user.status}`,
      module: "Security",
      ipAddress: getIpAddress(req)
    });
    sendJson(res, 200, user);
    return true;
  }

  if (req.method === "PATCH" && pathname === "/api/school") {
    const session = requireSession(req, "school.manage");
    const body = await readJson(req);
    const school = await store.updateSchool(body);
    await store.appendAuditLog({
      actor: session.name,
      action: "Updated school enterprise profile",
      module: "Setup",
      ipAddress: getIpAddress(req)
    });
    sendJson(res, 200, school);
    return true;
  }

  if (req.method === "POST" && pathname === "/api/campuses") {
    const session = requireSession(req, "school.manage");
    const body = await readJson(req);
    requireFields(body, ["name", "city"]);
    const campus = await store.createCampus(body);
    await store.appendAuditLog({
      actor: session.name,
      action: `Created campus ${campus.name}`,
      module: "Setup",
      ipAddress: getIpAddress(req)
    });
    sendJson(res, 201, campus);
    return true;
  }

  if (req.method === "GET" && pathname.startsWith("/api/enterprise/")) {
    requireSession(req, "dashboard.view");
    const collectionName = pathname.split("/").pop();
    const collection = await store.listEnterpriseCollection(collectionName);
    if (!collection) {
      sendError(res, 404, "Enterprise collection not found");
      return true;
    }
    sendJson(res, 200, collection);
    return true;
  }

  if (req.method === "GET" && pathname === "/api/students") {
    requireSession(req, "students.view");
    sendJson(res, 200, await store.listStudents());
    return true;
  }

  if (req.method === "POST" && pathname === "/api/students") {
    const session = requireSession(req, "students.manage");
    const body = await readJson(req);
    requireFields(body, ["name", "className", "department", "guardian"]);
    const student = await store.createStudent(body);
    await store.appendAuditLog({
      actor: session.name,
      action: `Created student profile for ${student.name}`,
      module: "Admissions",
      ipAddress: getIpAddress(req)
    });
    sendJson(res, 201, student);
    return true;
  }

  if (req.method === "PATCH" && pathname.startsWith("/api/attendance/")) {
    const session = requireSession(req, "attendance.manage");
    const studentId = pathname.split("/").pop();
    const body = await readJson(req);
    validateAttendance(body.status);
    const result = await store.updateAttendance(studentId, body.status);
    if (!result) {
      sendError(res, 404, "Student not found");
      return true;
    }
    await store.appendAuditLog({
      actor: session.name,
      action: `Updated attendance for ${result.student.name}`,
      module: "Attendance",
      ipAddress: getIpAddress(req)
    });
    sendJson(res, 200, result);
    return true;
  }

  if (req.method === "GET" && pathname === "/api/staff") {
    requireSession(req, "staff.manage");
    sendJson(res, 200, await store.listStaff());
    return true;
  }

  if (req.method === "GET" && pathname === "/api/expenses") {
    requireSession(req, "finance.view");
    sendJson(res, 200, await store.listExpenses());
    return true;
  }

  if (req.method === "GET" && pathname === "/api/messages") {
    requireSession(req, "communications.view");
    sendJson(res, 200, await store.listMessages());
    return true;
  }

  if (req.method === "POST" && pathname === "/api/messages") {
    const session = requireSession(req, "communications.manage");
    const body = await readJson(req);
    requireFields(body, ["channel", "audience", "body"]);
    const message = await store.createMessage(body);
    await store.appendAuditLog({
      actor: session.name,
      action: `Queued ${message.channel} notification`,
      module: "Communication",
      ipAddress: getIpAddress(req)
    });
    sendJson(res, 201, message);
    return true;
  }

  if (req.method === "POST" && pathname === "/api/reminders/fees") {
    const session = requireSession(req, "finance.manage");
    const result = await store.queueFeeReminders();
    await store.appendAuditLog({
      actor: session.name,
      action: `Queued ${result.count} fee reminders`,
      module: "Finance",
      ipAddress: getIpAddress(req)
    });
    sendJson(res, 201, result);
    return true;
  }

  sendError(res, 404, "API route not found");
  return true;
}

createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", `http://${host}:${port}`);
    if (url.pathname.startsWith("/api/")) {
      await handleApi(req, res, url);
      return;
    }

    const filePath = resolveRequest(req.url || "/");
    if (!filePath) {
      setSecurityHeaders(res);
      res.writeHead(403, { "content-type": "text/plain; charset=utf-8" });
      res.end("Forbidden");
      return;
    }

    const body = await readFile(filePath);
    setSecurityHeaders(res);
    res.writeHead(200, {
      "content-type": types[path.extname(filePath)] || "application/octet-stream"
    });
    res.end(body);
  } catch (error) {
    if (req.url?.startsWith("/api/")) {
      sendError(res, error.statusCode || 500, error.message || "Internal server error");
      return;
    }
    setSecurityHeaders(res);
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Not found");
  }
}).listen(port, host, () => {
  console.log(`SchoolCore is running at http://${host}:${port}`);
});
