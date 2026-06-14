import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as delay } from "node:timers/promises";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const port = 4181;
const tempDir = await mkdtemp(path.join(os.tmpdir(), "schoolcore-"));
const dataFile = path.join(tempDir, "schoolcore.verify.json");

const child = spawn(process.execPath, ["server.mjs"], {
  cwd: root,
  env: {
    ...process.env,
    HOST: "127.0.0.1",
    PORT: String(port),
    STORAGE_DRIVER: "json",
    DATA_FILE: dataFile
  },
  stdio: ["ignore", "pipe", "pipe"]
});

let output = "";
child.stdout.on("data", (chunk) => {
  output += chunk.toString();
});
child.stderr.on("data", (chunk) => {
  output += chunk.toString();
});

async function request(pathname, options) {
  const response = await fetch(`http://127.0.0.1:${port}${pathname}`, options);
  const text = await response.text();
  const body = text ? JSON.parse(text) : {};
  return {
    response,
    body
  };
}

async function authedRequest(token, pathname, options = {}) {
  return request(pathname, {
    ...options,
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token}`,
      ...(options.headers || {})
    }
  });
}

async function waitForServer() {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    try {
      const { response } = await request("/api/health");
      if (response.ok) return;
    } catch {
      await delay(250);
    }
  }
  throw new Error(`Server did not start. Output: ${output}`);
}

try {
  await waitForServer();

  const login = await request("/api/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      email: "admin@schoolcore.local",
      password: "Admin@12345"
    })
  });
  if (!login.response.ok || !login.body.token) {
    throw new Error("Login endpoint failed");
  }

  const token = login.body.token;
  const bootstrap = await authedRequest(token, "/api/bootstrap");
  if (!bootstrap.response.ok || !Array.isArray(bootstrap.body.students)) {
    throw new Error("Bootstrap endpoint failed");
  }
  if (!Array.isArray(bootstrap.body.enterpriseModules) || !Array.isArray(bootstrap.body.auditLogs)) {
    throw new Error("Enterprise bootstrap data missing");
  }

  const overview = await authedRequest(token, "/api/enterprise/overview");
  if (!overview.response.ok || typeof overview.body.collectionRate !== "number") {
    throw new Error("Enterprise overview endpoint failed");
  }

  const created = await authedRequest(token, "/api/students", {
    method: "POST",
    body: JSON.stringify({
      name: "Verification Student",
      className: "JSS 1A",
      department: "Junior School",
      guardian: "Verification Guardian"
    })
  });
  if (created.response.status !== 201 || !created.body.id) {
    throw new Error("Student create endpoint failed");
  }

  const attendance = await authedRequest(token, `/api/attendance/${created.body.id}`, {
    method: "PATCH",
    body: JSON.stringify({ status: "late" })
  });
  if (!attendance.response.ok || attendance.body.student.attendance !== "late") {
    throw new Error("Attendance endpoint failed");
  }

  const message = await authedRequest(token, "/api/messages", {
    method: "POST",
    body: JSON.stringify({
      channel: "SMS",
      audience: "All Parents",
      body: "Verification message"
    })
  });
  if (message.response.status !== 201 || !message.body.id) {
    throw new Error("Message endpoint failed");
  }

  const auditLogs = await authedRequest(token, "/api/audit-logs");
  if (!auditLogs.response.ok || !Array.isArray(auditLogs.body) || auditLogs.body.length === 0) {
    throw new Error("Audit log endpoint failed");
  }

  const createdUser = await authedRequest(token, "/api/users", {
    method: "POST",
    body: JSON.stringify({
      name: "Verification Accountant",
      email: "verification.accountant@schoolcore.local",
      role: "Accountant",
      password: "Verify@12345"
    })
  });
  if (createdUser.response.status !== 201 || createdUser.body.passwordHash) {
    throw new Error("User creation endpoint failed");
  }

  const suspendedUser = await authedRequest(token, `/api/users/${createdUser.body.id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status: "Suspended" })
  });
  if (!suspendedUser.response.ok || suspendedUser.body.status !== "Suspended") {
    throw new Error("User status endpoint failed");
  }

  const school = await authedRequest(token, "/api/school", {
    method: "PATCH",
    body: JSON.stringify({
      name: "Verification Enterprise Academy",
      branch: "Verification Campus",
      academicSession: "2026/2027",
      term: "First Term",
      region: "Lagos, Nigeria",
      dataResidency: "West Africa",
      complianceTier: "Enterprise Verification"
    })
  });
  if (!school.response.ok || school.body.name !== "Verification Enterprise Academy") {
    throw new Error("School setup endpoint failed");
  }

  const campus = await authedRequest(token, "/api/campuses", {
    method: "POST",
    body: JSON.stringify({
      name: "Verification Annex",
      city: "Abuja"
    })
  });
  if (campus.response.status !== 201 || campus.body.name !== "Verification Annex") {
    throw new Error("Campus creation endpoint failed");
  }

  const blocked = await fetch(`http://127.0.0.1:${port}/.env`);
  if (blocked.ok) {
    throw new Error("Static server exposed a private file");
  }

  console.log("Local fullstack verification passed");
} finally {
  child.kill();
  await new Promise((resolve) => child.once("close", resolve));
  await rm(tempDir, { recursive: true, force: true });
}
