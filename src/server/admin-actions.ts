"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { roleChangeDenial, roleEditDenial, userDeleteDenial } from "@/lib/guards";
import { processDueJobs } from "@/lib/jobs";
import { can } from "@/lib/permissions";
import { requireOffice, requireUser } from "@/lib/session";
import type { FormState } from "@/lib/types";
import { cleanEmail, cleanMultiline, cleanPath, cleanText, slugify, validEmail } from "@/lib/validators";

export async function runJobs() {
  const actor = await requireOffice();
  if (!can(actor, "jobs.process")) redirect("/forbidden");
  const summary = await processDueJobs();
  await writeAudit(
    actor.id,
    "jobs.run",
    "Job",
    null,
    `Ran the worker. Processed ${summary.processed}, completed ${summary.completed}, skipped ${summary.skipped}, failed ${summary.failed}.`,
  );
  redirect(
    `/admin/jobs?ran=${summary.processed}&completed=${summary.completed}&skipped=${summary.skipped}&failed=${summary.failed}`,
  );
}

export async function updateSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireOffice();
  if (!can(actor, "settings.write")) redirect("/forbidden");
  const companyName = cleanText(formData.get("companyName"), 80) || "Afterword";
  const supportEmail = cleanEmail(formData.get("supportEmail"));
  const enabled = formData.get("noteEnabled") === "true" ? "true" : "false";
  if (!validEmail(supportEmail)) return { error: "Enter a valid support email." };
  await prisma.$transaction([
    prisma.setting.upsert({ where: { key: "companyName" }, update: { value: companyName }, create: { key: "companyName", value: companyName } }),
    prisma.setting.upsert({ where: { key: "supportEmail" }, update: { value: supportEmail }, create: { key: "supportEmail", value: supportEmail } }),
    prisma.setting.upsert({ where: { key: "noteEnabled" }, update: { value: enabled }, create: { key: "noteEnabled", value: enabled } }),
  ]);
  await writeAudit(actor.id, "settings.update", "Setting", "noteEnabled", `noteEnabled is ${enabled}.`);
  redirect("/admin/settings?saved=1");
}

export async function createUser(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireOffice();
  if (!can(actor, "users.write")) redirect("/forbidden");
  const name = cleanText(formData.get("name"), 80);
  const email = cleanEmail(formData.get("email"));
  const password = String(formData.get("password") || "");
  const requestedRole = String(formData.get("roleId") || "");
  if (name.length < 2) return { error: "Enter a name." };
  if (!validEmail(email)) return { error: "Enter a valid email." };
  if (password.length < 8 || password.length > 72) return { error: "Use a password of 8 to 72 characters." };
  const taken = await prisma.user.findUnique({ where: { email } });
  if (taken) return { error: "That email already has an account." };

  const member = await prisma.role.findUnique({ where: { name: "USER" } });
  if (!member) return { error: "The member role is missing." };
  let roleId = member.id;
  if (actor.role === "ADMIN" && requestedRole) {
    const role = await prisma.role.findUnique({ where: { id: requestedRole } });
    if (!role) return { error: "Choose a role that exists." };
    roleId = role.id;
  } else if (requestedRole && requestedRole !== member.id) {
    await writeAudit(actor.id, "roles.update.denied", "User", null, "Staff cannot assign a role other than member.");
    return { error: "Staff cannot change roles. New accounts stay on the member role." };
  }

  const user = await prisma.user.create({
    data: { name, email, passwordHash: await bcrypt.hash(password, 10), roleId },
  });
  await writeAudit(actor.id, "users.create", "User", user.id, `Created ${email}.`);
  redirect(`/admin/users/${user.id}`);
}

export async function updateUser(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireOffice();
  if (!can(actor, "users.write")) redirect("/forbidden");
  const id = String(formData.get("userId") || "");
  const target = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!target) return { error: "That account is gone." };
  if (actor.role === "STAFF" && target.role.name === "ADMIN") {
    await writeAudit(actor.id, "users.update.denied", "User", target.id, "Staff cannot change an admin account.");
    return { error: "Staff cannot change an admin account." };
  }

  const nextRoleId = String(formData.get("roleId") || target.roleId);
  const denial = roleChangeDenial(actor, target.roleId, nextRoleId);
  if (denial) {
    await writeAudit(actor.id, "roles.update.denied", "User", target.id, denial);
    return { error: denial };
  }
  const role = await prisma.role.findUnique({ where: { id: nextRoleId } });
  if (!role) return { error: "Choose a role that exists." };

  const password = String(formData.get("password") || "");
  if (password && actor.role !== "ADMIN") {
    return { error: "Staff cannot set another person's password." };
  }
  if (password && (password.length < 8 || password.length > 72)) {
    return { error: "Use a password of 8 to 72 characters, or leave it blank." };
  }

  const name = cleanText(formData.get("name"), 80);
  if (name.length < 2) return { error: "Enter a name." };
  const active = formData.get("active") === "on";
  if (!active && target.role.name === "ADMIN") {
    const admins = await prisma.user.count({ where: { active: true, role: { name: "ADMIN" }, id: { not: target.id } } });
    if (admins < 1) return { error: "Keep at least one active admin." };
  }

  await prisma.user.update({
    where: { id: target.id },
    data: {
      name,
      phone: cleanText(formData.get("phone"), 40),
      address: cleanText(formData.get("address"), 160),
      active,
      roleId: role.id,
      ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
    },
  });
  await writeAudit(actor.id, "users.update", "User", target.id, `Updated ${target.email}.`);
  redirect(`/admin/users/${target.id}?saved=1`);
}

export async function deleteUser(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  const denial = userDeleteDenial(actor);
  const id = String(formData.get("userId") || "");
  if (denial) {
    await writeAudit(actor.id, "users.delete.denied", "User", id || null, denial);
    return { error: denial };
  }
  const target = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!target) return { error: "That account is gone." };
  if (target.id === actor.id) return { error: "You cannot delete the account you are signed in with." };
  if (target.role.name === "ADMIN") {
    const admins = await prisma.user.count({ where: { role: { name: "ADMIN" } } });
    if (admins <= 1) return { error: "Keep at least one admin account." };
  }
  await prisma.user.delete({ where: { id: target.id } });
  await writeAudit(actor.id, "users.delete", "User", target.id, `Deleted ${target.email}.`);
  redirect("/admin/users");
}

export async function updateRole(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  const denial = roleEditDenial(actor);
  const roleId = String(formData.get("roleId") || "");
  if (denial) {
    await writeAudit(actor.id, "roles.update.denied", "Role", roleId || null, denial);
    return { error: denial };
  }
  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) return { error: "That role is gone." };
  const description = cleanText(formData.get("description"), 400);
  if (description.length < 8) return { error: "Write a short description of the role." };
  const permissionIds = formData.getAll("permissionId").map((value) => String(value));
  const permissions = await prisma.permission.findMany({ where: { id: { in: permissionIds } } });
  if (role.name === "ADMIN") {
    const keys = new Set(permissions.map((item) => item.key));
    if (!keys.has("roles.write") || !keys.has("users.delete")) {
      return { error: "The admin role keeps role editing and account deletion." };
    }
  }
  await prisma.$transaction([
    prisma.role.update({ where: { id: role.id }, data: { description } }),
    prisma.rolePermission.deleteMany({ where: { roleId: role.id } }),
    ...(permissions.length
      ? [
          prisma.rolePermission.createMany({
            data: permissions.map((permission) => ({ roleId: role.id, permissionId: permission.id })),
          }),
        ]
      : []),
  ]);
  await writeAudit(actor.id, "roles.update", "Role", role.id, `Updated ${role.name}.`);
  redirect(`/admin/roles/${role.id}?saved=1`);
}

export async function savePost(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireOffice();
  if (!can(actor, "blog.write")) redirect("/forbidden");
  const id = String(formData.get("postId") || "");
  const title = cleanText(formData.get("title"), 140);
  const excerpt = cleanText(formData.get("excerpt"), 240);
  const content = cleanMultiline(formData.get("content"), 12000);
  const authorName = cleanText(formData.get("authorName"), 80);
  let slug = slugify(cleanText(formData.get("slug"), 80) || title);
  const published = formData.get("published") === "on";
  if (title.length < 4) return { error: "Add a title." };
  if (excerpt.length < 12) return { error: "Add an excerpt." };
  if (content.length < 40) return { error: "Write the post." };
  if (!slug) return { error: "The slug needs letters or numbers." };
  const clash = await prisma.blogPost.findFirst({ where: { slug, ...(id ? { id: { not: id } } : {}) } });
  if (clash) slug = `${slug}-${Date.now().toString(36)}`.slice(0, 80);
  const data = { title, excerpt, content, authorName: authorName || actor.name, slug, published };
  const post = id
    ? await prisma.blogPost.update({ where: { id }, data })
    : await prisma.blogPost.create({ data });
  await writeAudit(actor.id, id ? "blog.update" : "blog.create", "BlogPost", post.id, title);
  redirect(`/admin/blog/${post.id}?saved=1`);
}

export async function deletePost(formData: FormData) {
  const actor = await requireOffice();
  if (!can(actor, "blog.write")) redirect("/forbidden");
  const id = String(formData.get("postId") || "");
  await prisma.blogPost.delete({ where: { id } }).catch(() => null);
  await writeAudit(actor.id, "blog.delete", "BlogPost", id, "Removed a journal post.");
  redirect("/admin/blog");
}

export async function deleteContact(formData: FormData) {
  const actor = await requireOffice();
  if (!can(actor, "messages.read")) redirect("/forbidden");
  const id = String(formData.get("id") || "");
  await prisma.contactMessage.delete({ where: { id } }).catch(() => null);
  await writeAudit(actor.id, "contact.delete", "ContactMessage", id, "Removed a contact message.");
  redirect("/admin/contacts");
}

export async function saveTestimonial(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireOffice();
  if (!can(actor, "content.write")) redirect("/forbidden");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const role = cleanText(formData.get("role"), 80);
  const quote = cleanText(formData.get("quote"), 500);
  const sortOrder = Number(formData.get("sortOrder") || 0);
  const published = formData.get("published") === "on";
  if (name.length < 2 || role.length < 2 || quote.length < 12) return { error: "Name, role, and quote are required." };
  const data = { name, role, quote, published, sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0 };
  if (id) await prisma.testimonial.update({ where: { id }, data });
  else await prisma.testimonial.create({ data });
  await writeAudit(actor.id, "testimonial.save", "Testimonial", id || null, name);
  redirect("/admin/testimonials?saved=1");
}

export async function deleteTestimonial(formData: FormData) {
  const actor = await requireOffice();
  if (!can(actor, "content.write")) redirect("/forbidden");
  const id = String(formData.get("id") || "");
  await prisma.testimonial.delete({ where: { id } }).catch(() => null);
  redirect("/admin/testimonials");
}

export async function savePlan(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireOffice();
  if (!can(actor, "content.write")) redirect("/forbidden");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const priceCents = Number(formData.get("priceCents"));
  const period = cleanText(formData.get("period"), 40);
  const description = cleanText(formData.get("description"), 240);
  const features = cleanMultiline(formData.get("features"), 2000);
  const sortOrder = Number(formData.get("sortOrder") || 0);
  const highlighted = formData.get("highlighted") === "on";
  if (name.length < 2) return { error: "Name the label." };
  if (!Number.isInteger(priceCents) || priceCents < 0 || priceCents > 100000000) {
    return { error: "Enter the price label as a whole number of cents." };
  }
  if (!period) return { error: "Add a period label, such as month or year." };
  const data = {
    name,
    priceCents,
    period,
    description,
    features,
    highlighted,
    sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
  };
  if (id) await prisma.pricingPlan.update({ where: { id }, data });
  else await prisma.pricingPlan.create({ data });
  await writeAudit(actor.id, "pricing.save", "PricingPlan", id || null, `${name} labeled ${priceCents} cents.`);
  redirect("/admin/pricing?saved=1");
}

export async function deletePlan(formData: FormData) {
  const actor = await requireOffice();
  if (!can(actor, "content.write")) redirect("/forbidden");
  const id = String(formData.get("id") || "");
  await prisma.pricingPlan.delete({ where: { id } }).catch(() => null);
  redirect("/admin/pricing");
}

export async function saveMedia(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireOffice();
  if (!can(actor, "content.write")) redirect("/forbidden");
  const name = cleanText(formData.get("name"), 80);
  const path = cleanPath(formData.get("path"));
  const mime = cleanText(formData.get("mime"), 80);
  const note = cleanText(formData.get("note"), 240);
  if (name.length < 2) return { error: "Name the file." };
  if (!path) return { error: "Enter a site path that starts with / and does not climb directories." };
  if (!mime) return { error: "Enter a mime type, such as image/svg+xml." };
  const row = await prisma.mediaAsset.create({ data: { name, path, mime, note } });
  await writeAudit(actor.id, "media.create", "MediaAsset", row.id, path);
  redirect("/admin/media?saved=1");
}

export async function deleteMedia(formData: FormData) {
  const actor = await requireOffice();
  if (!can(actor, "content.write")) redirect("/forbidden");
  const id = String(formData.get("id") || "");
  await prisma.mediaAsset.delete({ where: { id } }).catch(() => null);
  redirect("/admin/media");
}

export async function createNotice(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireOffice();
  if (!can(actor, "notifications.read")) redirect("/forbidden");
  const title = cleanText(formData.get("title"), 120);
  const body = cleanText(formData.get("body"), 1000);
  const userId = String(formData.get("userId") || "");
  if (title.length < 3 || body.length < 3) return { error: "Add a title and a body." };
  if (userId === "all") {
    const people = await prisma.user.findMany({ where: { active: true }, select: { id: true } });
    await prisma.notification.createMany({ data: people.map((person) => ({ userId: person.id, title, body })) });
  } else {
    const person = await prisma.user.findUnique({ where: { id: userId } });
    if (!person) return { error: "Choose a person." };
    await prisma.notification.create({ data: { userId: person.id, title, body } });
  }
  await writeAudit(actor.id, "notice.create", "Notification", null, title);
  redirect("/admin/notifications?saved=1");
}
