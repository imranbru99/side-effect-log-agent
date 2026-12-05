import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, readSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { can, isOfficeRole } from "@/lib/permissions";
import type { AppRole, SessionUser } from "@/lib/types";

function asRole(name: string): AppRole {
  if (name === "ADMIN" || name === "STAFF" || name === "USER") return name;
  return "USER";
}

export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await readSession(token);
  if (!session) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.sub },
    include: { role: { include: { permissions: { include: { permission: true } } } } },
  });
  if (!user || !user.active) return null;
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    address: user.address,
    notifyOnShare: user.notifyOnShare,
    active: user.active,
    role: asRole(user.role.name),
    permissions: user.role.permissions.map((row) => row.permission.key),
  };
});

export async function requireUser() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireOffice() {
  const user = await requireUser();
  if (!isOfficeRole(user.role)) redirect("/forbidden");
  return user;
}

export async function requirePermission(permission: string) {
  const user = await requireOffice();
  if (!can(user, permission)) redirect("/forbidden");
  return user;
}
