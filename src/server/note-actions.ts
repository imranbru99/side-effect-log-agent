"use server";

import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { enqueueSideNote } from "@/lib/jobs";
import { can } from "@/lib/permissions";
import { requireUser } from "@/lib/session";
import type { FormState } from "@/lib/types";
import { cleanDay, cleanMedicine, cleanSymptom } from "@/lib/validators";

async function ownerFor(actor: Awaited<ReturnType<typeof requireUser>>, requested: string) {
  if (!can(actor, "notes.write.all")) return actor.id;
  const id = requested || actor.id;
  const owner = await prisma.user.findFirst({ where: { id, active: true } });
  return owner?.id ?? null;
}

export async function saveNote(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  const noteId = String(formData.get("noteId") || "");
  const existing = noteId ? await prisma.note.findUnique({ where: { id: noteId } }) : null;
  if (noteId && !existing) return { error: "That note is gone." };
  if (existing) {
    const allowed = can(actor, "notes.write.all") || (can(actor, "notes.write.own") && existing.userId === actor.id);
    if (!allowed) return { error: "You cannot edit this note." };
  } else if (!can(actor, "notes.write.own") && !can(actor, "notes.write.all")) {
    return { error: "You cannot add a note." };
  }

  const ownerId = await ownerFor(actor, String(formData.get("userId") || ""));
  if (!ownerId) return { error: "Choose a person who still has an active account." };
  if (existing && existing.userId !== ownerId && !can(actor, "notes.write.all")) {
    return { error: "You cannot move this note to another daybook." };
  }

  const notedOn = cleanDay(formData.get("notedOn"));
  if (!notedOn) return { error: "Enter the day as YYYY-MM-DD." };

  const medicineName = cleanMedicine(formData.get("medicineName"));
  const symptomWord = cleanSymptom(formData.get("symptomWord"));
  if (symptomWord === null) {
    return { error: "Use one symptom word: letters, with an optional hyphen or apostrophe." };
  }
  if ((medicineName === "") !== (symptomWord === "")) {
    return { error: "Write the bottle name and one symptom word, or leave both empty for the single blank note." };
  }
  const wantsBlank = medicineName === "" && symptomWord === "";

  if (medicineName.length > 80) return { error: "Keep the bottle name to 80 characters." };

  if (wantsBlank) {
    const blankCount = await prisma.note.count({
      where: { userId: ownerId, blank: true, ...(existing ? { id: { not: existing.id } } : {}) },
    });
    if (blankCount >= 1) return { error: "One blank note is already in this daybook." };
  } else {
    const clash = await prisma.note.findFirst({
      where: {
        userId: ownerId,
        medicineName,
        symptomWord,
        notedOn,
        blank: false,
        ...(existing ? { id: { not: existing.id } } : {}),
      },
    });
    if (clash) return { error: "That bottle name and symptom word are already written for this day." };
  }

  const identityChanged =
    !!existing &&
    (existing.medicineName !== medicineName || existing.symptomWord !== symptomWord || existing.blank !== wantsBlank);

  const data = {
    userId: ownerId,
    medicineName: wantsBlank ? "" : medicineName,
    symptomWord: wantsBlank ? "" : symptomWord,
    notedOn,
    blank: wantsBlank,
    shareLine: wantsBlank || identityChanged ? "" : (existing?.shareLine ?? ""),
  };

  const note = existing
    ? await prisma.note.update({ where: { id: existing.id }, data })
    : await prisma.note.create({ data });

  if (
    existing &&
    !existing.blank &&
    existing.medicineName &&
    existing.symptomWord &&
    (existing.medicineName !== medicineName || existing.symptomWord !== symptomWord || existing.userId !== ownerId)
  ) {
    await enqueueSideNote(actor.id, {
      userId: existing.userId,
      medicineName: existing.medicineName,
      symptomWord: existing.symptomWord,
    });
  }
  if (!wantsBlank) {
    await enqueueSideNote(actor.id, { userId: ownerId, medicineName, symptomWord });
  }

  await writeAudit(
    actor.id,
    existing ? "note.update" : "note.create",
    "Note",
    note.id,
    wantsBlank
      ? `Saved a blank note on ${notedOn}.`
      : `Saved ${medicineName} / ${symptomWord} on ${notedOn}.`,
  );
  redirect(can(actor, "notes.write.all") && ownerId !== actor.id ? `/admin/notes/${note.id}` : `/notes/${note.id}`);
}

export async function deleteNote(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  const noteId = String(formData.get("noteId") || "");
  const note = await prisma.note.findUnique({ where: { id: noteId } });
  if (!note) return { error: "That note is gone." };
  const allowed = can(actor, "notes.write.all") || (can(actor, "notes.write.own") && note.userId === actor.id);
  if (!allowed) return { error: "You cannot remove this note." };
  await prisma.note.delete({ where: { id: note.id } });
  if (!note.blank && note.medicineName && note.symptomWord) {
    await enqueueSideNote(actor.id, {
      userId: note.userId,
      medicineName: note.medicineName,
      symptomWord: note.symptomWord,
    });
  }
  await writeAudit(actor.id, "note.delete", "Note", note.id, `Removed a note dated ${note.notedOn}.`);
  redirect(can(actor, "notes.write.all") && note.userId !== actor.id ? "/admin/notes" : "/notes");
}
