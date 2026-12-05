"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import type { FormState } from "@/lib/types";
import { cleanText } from "@/lib/validators";

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  const name = cleanText(formData.get("name"), 80);
  const phone = cleanText(formData.get("phone"), 40);
  const address = cleanText(formData.get("address"), 160);
  const password = String(formData.get("password") || "");
  if (name.length < 2) return { error: "Enter the name you want on the daybook." };
  if (password && (password.length < 8 || password.length > 72)) {
    return { error: "Use a password of 8 to 72 characters, or leave it blank." };
  }
  await prisma.user.update({
    where: { id: actor.id },
    data: {
      name,
      phone,
      address,
      ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
    },
  });
  await writeAudit(actor.id, "profile.update", "User", actor.id, "Updated profile details.");
  redirect("/profile?saved=1");
}

export async function updatePreferences(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  const notifyOnShare = formData.get("notifyOnShare") === "true";
  await prisma.user.update({ where: { id: actor.id }, data: { notifyOnShare } });
  await writeAudit(
    actor.id,
    "preferences.update",
    "User",
    actor.id,
    notifyOnShare ? "Share-line notices are on." : "Share-line notices are off.",
  );
  redirect("/settings?saved=1");
}

export async function markNotification(formData: FormData) {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  const scope = String(formData.get("scope") || "one");
  if (scope === "all") {
    await prisma.notification.updateMany({ where: { userId: actor.id, read: false }, data: { read: true } });
  } else if (id) {
    await prisma.notification.updateMany({ where: { id, userId: actor.id }, data: { read: true } });
  }
  redirect("/notifications");
}

export async function sendContact(_prev: FormState, formData: FormData): Promise<FormState> {
  const { getSessionUser } = await import("@/lib/session");
  const actor = await getSessionUser();
  const name = cleanText(formData.get("name"), 80);
  const email = cleanText(formData.get("email"), 160).toLowerCase();
  const subject = cleanText(formData.get("subject"), 120);
  const message = cleanText(formData.get("message"), 4000);
  if (name.length < 2) return { error: "Enter your name." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email." };
  if (subject.length < 3) return { error: "Add a short subject." };
  if (message.length < 10) return { error: "Write a message of at least a sentence." };
  const row = await prisma.contactMessage.create({
    data: { name, email, subject, message, userId: actor?.id },
  });
  await writeAudit(actor?.id ?? null, "contact.create", "ContactMessage", row.id, `Message from ${email}: ${subject}.`);
  redirect("/contact?sent=1");
}
