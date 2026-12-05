"use server";

import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { SESSION_COOKIE, sessionCookieOptions, signSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import type { FormState } from "@/lib/types";
import { cleanEmail, cleanText, safeNext, validEmail } from "@/lib/validators";

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = cleanEmail(formData.get("email"));
  const password = String(formData.get("password") || "");
  const next = safeNext(formData.get("next"));
  if (!validEmail(email) || password.length < 8) {
    return { error: "Check the email and password." };
  }

  const user = await prisma.user.findUnique({ where: { email }, include: { role: true } });
  if (!user || !user.active) return { error: "That account is not available." };
  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) return { error: "Check the email and password." };

  const token = await signSession({ sub: user.id, email: user.email, role: user.role.name });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, sessionCookieOptions());
  await writeAudit(user.id, "auth.login", "User", user.id, `Signed in as ${user.email}.`);
  redirect(next);
}

export async function register(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = cleanText(formData.get("name"), 80);
  const email = cleanEmail(formData.get("email"));
  const password = String(formData.get("password") || "");
  if (name.length < 2) return { error: "Enter the name you want on the daybook." };
  if (!validEmail(email)) return { error: "Enter a valid email." };
  if (password.length < 8 || password.length > 72) return { error: "Use a password of 8 to 72 characters." };

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return { error: "That email already has a daybook." };

  const role = await prisma.role.findUnique({ where: { name: "USER" } });
  if (!role) return { error: "The member role is not ready yet. Ask an admin to finish setup." };

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash: await bcrypt.hash(password, 10),
      roleId: role.id,
    },
  });
  const token = await signSession({ sub: user.id, email: user.email, role: "USER" });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, sessionCookieOptions());
  await writeAudit(user.id, "auth.register", "User", user.id, `Opened a daybook for ${user.email}.`);
  await prisma.notification.create({
    data: {
      userId: user.id,
      title: "Your daybook is open",
      body: "Write a medicine name exactly as the bottle prints it, and one symptom word for the day. Afterword does not change a dose, does not tell you to stop a medicine, and does not diagnose.",
    },
  });
  redirect("/dashboard");
}

export async function logout() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  redirect("/");
}
