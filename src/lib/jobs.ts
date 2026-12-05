import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { SHARE_SENTENCE, SIDE_NOTE } from "@/lib/sentence";
import { noteEnabled } from "@/lib/settings";

type NotePayload = {
  userId?: string;
  medicineName?: string;
  symptomWord?: string;
};

function parsePayload(payload: string): NotePayload {
  try {
    const parsed = JSON.parse(payload) as NotePayload;
    return {
      userId: typeof parsed.userId === "string" ? parsed.userId : undefined,
      medicineName: typeof parsed.medicineName === "string" ? parsed.medicineName : undefined,
      symptomWord: typeof parsed.symptomWord === "string" ? parsed.symptomWord : undefined,
    };
  } catch {
    return {};
  }
}

export async function applySideNote(payload: string, actorId: string | null) {
  const parsed = parsePayload(payload);
  if (!parsed.userId || !parsed.medicineName || !parsed.symptomWord) {
    throw new Error("SIDE_NOTE needs a userId, the bottle name, and the symptom word.");
  }
  const person = await prisma.user.findUnique({
    where: { id: parsed.userId },
    select: { id: true, email: true, notifyOnShare: true },
  });
  if (!person) throw new Error("That person is no longer on this install.");

  const enabled = await noteEnabled();
  if (!enabled) {
    await writeAudit(
      actorId,
      "note.skip",
      "User",
      person.id,
      `Skipped ${parsed.medicineName} / ${parsed.symptomWord} for ${person.email} because noteEnabled is off.`,
    );
    return {
      status: "skipped" as const,
      result: `Skipped ${person.email} for "${parsed.medicineName}" and "${parsed.symptomWord}" because noteEnabled is off. The share sentence was not written.`,
    };
  }

  const notes = await prisma.note.findMany({
    where: {
      userId: person.id,
      medicineName: parsed.medicineName,
      symptomWord: parsed.symptomWord,
      blank: false,
    },
    select: { id: true, notedOn: true, shareLine: true },
  });
  const days = new Set(notes.map((note) => note.notedOn));

  if (days.size >= 2) {
    const fresh = notes.some((note) => note.shareLine !== SHARE_SENTENCE);
    await prisma.note.updateMany({
      where: { id: { in: notes.map((note) => note.id) } },
      data: { shareLine: SHARE_SENTENCE },
    });
    if (fresh && person.notifyOnShare) {
      await prisma.notification.create({
        data: {
          userId: person.id,
          title: `Share line for ${parsed.medicineName}`,
          body: `${parsed.symptomWord} is written on ${days.size} different days. ${SHARE_SENTENCE}`,
        },
      });
    }
    await writeAudit(
      actorId,
      "note.share",
      "User",
      person.id,
      `Filed the share sentence for ${person.email}: ${parsed.medicineName} / ${parsed.symptomWord} on ${days.size} days.`,
    );
    return {
      status: "completed" as const,
      result: `Filed "${SHARE_SENTENCE}" on ${notes.length} notes for ${person.email} (${parsed.medicineName}, ${parsed.symptomWord}, ${days.size} days). No dose was changed.`,
    };
  }

  if (notes.length > 0) {
    await prisma.note.updateMany({
      where: {
        userId: person.id,
        medicineName: parsed.medicineName,
        symptomWord: parsed.symptomWord,
        blank: false,
      },
      data: { shareLine: "" },
    });
  }
  const dayWord = days.size === 1 ? "day" : "days";
  await writeAudit(
    actorId,
    "note.quiet",
    "User",
    person.id,
    `No share sentence for ${person.email}: ${parsed.medicineName} / ${parsed.symptomWord} is on ${days.size} ${dayWord}.`,
  );
  return {
    status: "completed" as const,
    result: `No share sentence for ${person.email}: "${parsed.medicineName}" and "${parsed.symptomWord}" appear on ${days.size} ${dayWord}. The sentence is filed only after two different days.`,
  };
}

async function samePending(payload: NotePayload) {
  const pending = await prisma.job.findMany({
    where: { type: SIDE_NOTE, status: "pending" },
    select: { payload: true },
  });
  return pending.some((job) => {
    const parsed = parsePayload(job.payload);
    return (
      parsed.userId === payload.userId &&
      parsed.medicineName === payload.medicineName &&
      parsed.symptomWord === payload.symptomWord
    );
  });
}

export async function enqueueSideNote(
  createdById: string | null,
  payload: { userId: string; medicineName: string; symptomWord: string },
  runAt = new Date(),
) {
  if (!payload.userId || !payload.medicineName || !payload.symptomWord) return null;
  if (await samePending(payload)) return null;
  return prisma.job.create({
    data: {
      type: SIDE_NOTE,
      payload: JSON.stringify({
        userId: payload.userId,
        medicineName: payload.medicineName,
        symptomWord: payload.symptomWord,
      }),
      status: "pending",
      runAt,
      createdById,
    },
  });
}

export async function processDueJobs(now = new Date()) {
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, skipped: 0, failed: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    try {
      if (job.type !== SIDE_NOTE) {
        throw new Error(`No handler is registered for job type ${job.type}.`);
      }
      const outcome = await applySideNote(job.payload, job.createdById);
      await prisma.job.update({
        where: { id: job.id },
        data: { status: outcome.status, result: outcome.result.slice(0, 4000), lastError: "" },
      });
      if (outcome.status === "skipped") summary.skipped += 1;
      else summary.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message.slice(0, 1000) },
      });
      summary.failed += 1;
    }
  }

  return summary;
}
