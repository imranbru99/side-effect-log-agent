export const PERMISSIONS = [
  {
    key: "notes.read.own",
    name: "Read own daybook",
    description: "View the signed-in person's medicine notes.",
  },
  {
    key: "notes.write.own",
    name: "Write own daybook",
    description: "Add, update, and remove the signed-in person's notes.",
  },
  {
    key: "notes.read.all",
    name: "Read every daybook",
    description: "View notes for every person on this install.",
  },
  {
    key: "notes.write.all",
    name: "Write every daybook",
    description: "Add, update, and remove notes for any person.",
  },
  {
    key: "users.read",
    name: "Read accounts",
    description: "View the account directory.",
  },
  {
    key: "users.write",
    name: "Edit accounts",
    description: "Create accounts and update contact details. Does not include role changes or deletion.",
  },
  {
    key: "users.delete",
    name: "Delete accounts",
    description: "Remove an account. Admins only. Staff are refused in the server action.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change role descriptions and permissions. Admins only. Staff are refused in the server action.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the SIDE_NOTE queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Run due SIDE_NOTE jobs from the office.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change office settings, including the noteEnabled flag.",
  },
  {
    key: "blog.write",
    name: "Edit the journal",
    description: "Publish and edit journal posts.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit price labels, quotes, and the media path register.",
  },
  {
    key: "notifications.read",
    name: "Read all notices",
    description: "View in-app notices across accounts.",
  },
  {
    key: "audit.read",
    name: "Read the audit log",
    description: "View the audit trail.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View messages sent from the public contact form.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = ["notes.read.own", "notes.write.own"];

export function can(user: { role: string; permissions: string[] }, permission: string) {
  return user.role === "ADMIN" || user.permissions.includes(permission);
}

export function isOfficeRole(role: string) {
  return role === "ADMIN" || role === "STAFF";
}
