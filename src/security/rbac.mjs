export const rolePermissions = {
  "Super Admin": ["*"],
  Admin: [
    "dashboard.view",
    "students.view",
    "students.manage",
    "staff.view",
    "staff.manage",
    "attendance.manage",
    "finance.view",
    "finance.manage",
    "academics.view",
    "academics.manage",
    "library.view",
    "library.manage",
    "logistics.view",
    "logistics.manage",
    "inventory.view",
    "inventory.manage",
    "communications.view",
    "communications.manage",
    "security.view",
    "security.manage",
    "school.manage",
    "compliance.view"
  ],
  Teacher: ["dashboard.view", "students.view", "attendance.manage", "academics.manage", "communications.view"],
  Accountant: ["dashboard.view", "finance.view", "finance.manage", "communications.view"],
  Parent: ["dashboard.view", "parent.view", "communications.view"],
  Student: ["dashboard.view", "student.view"],
  Librarian: ["dashboard.view", "library.manage"],
  "Transport Manager": ["dashboard.view", "logistics.manage"]
};

export function hasPermission(role, permission) {
  const permissions = rolePermissions[role] || [];
  return permissions.includes("*") || permissions.includes(permission);
}

export function listRoles() {
  return Object.entries(rolePermissions).map(([role, permissions]) => ({
    role,
    permissions
  }));
}
