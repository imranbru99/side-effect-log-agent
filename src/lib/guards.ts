import { can } from "@/lib/permissions";

type Actor = { id: string; role: string; permissions: string[] };

export function roleChangeDenial(actor: Actor, currentRoleId: string, nextRoleId: string) {
  if (!nextRoleId || nextRoleId === currentRoleId) return "";
  if (actor.role === "STAFF") return "Staff cannot change roles.";
  if (!can(actor, "roles.write")) return "You cannot change roles.";
  return "";
}

export function roleEditDenial(actor: Actor) {
  if (actor.role === "STAFF") return "Staff cannot edit roles.";
  if (!can(actor, "roles.write")) return "You cannot edit roles.";
  return "";
}

export function userDeleteDenial(actor: Actor) {
  if (actor.role === "STAFF") return "Staff cannot delete users.";
  if (!can(actor, "users.delete")) return "You cannot delete users.";
  return "";
}
