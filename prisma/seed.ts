import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/db";
import { enqueueSideNote, processDueJobs } from "../src/lib/jobs";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";
import { SHARE_SENTENCE } from "../src/lib/sentence";

function article(blocks: string[]) {
  return blocks.join("\n\n");
}

async function main() {
  await prisma.job.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.note.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();

  const permissionRows = [];
  for (const item of PERMISSIONS) {
    permissionRows.push(await prisma.permission.create({ data: item }));
  }
  const excluded = new Set<string>(STAFF_EXCLUDED);
  const userKeys = new Set<string>(USER_PERMISSIONS);

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Full control of this Afterword install, including roles, account deletion, the noteEnabled flag, and every daybook.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "Office desk. Read and correct daybooks, run SIDE_NOTE, and edit the journal. Cannot edit roles or delete accounts.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Personal daybook. Write your own bottle names and symptom words.",
    },
  });

  await prisma.rolePermission.createMany({
    data: permissionRows.map((permission) => ({ roleId: adminRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => !excluded.has(permission.key))
      .map((permission) => ({ roleId: staffRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => userKeys.has(permission.key))
      .map((permission) => ({ roleId: userRole.id, permissionId: permission.id })),
  });

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      email: "admin@afterword.test",
      passwordHash: adminHash,
      name: "Nadia Rahman",
      phone: "415-555-0142",
      address: "12 Margin Street, Oakland",
      roleId: adminRole.id,
    },
  });
  const staff = await prisma.user.create({
    data: {
      email: "staff@afterword.test",
      passwordHash: staffHash,
      name: "Owen Blake",
      phone: "415-555-0177",
      address: "12 Margin Street, Oakland",
      roleId: staffRole.id,
    },
  });
  const member = await prisma.user.create({
    data: {
      email: "user@afterword.test",
      passwordHash: userHash,
      name: "Priya Sen",
      phone: "415-555-0108",
      address: "4 Quire Lane, Oakland",
      roleId: userRole.id,
    },
  });

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "Afterword" },
      { key: "supportEmail", value: "hello@afterword.test" },
      { key: "noteEnabled", value: "false" },
    ],
  });

  await prisma.note.create({
    data: {
      userId: member.id,
      medicineName: "ibuprofen",
      symptomWord: "headache",
      notedOn: "2026-10-02",
      shareLine: "",
      blank: false,
    },
  });
  await prisma.note.create({
    data: {
      userId: member.id,
      medicineName: "ibuprofen",
      symptomWord: "headache",
      notedOn: "2026-10-09",
      shareLine: "",
      blank: false,
    },
  });
  await prisma.note.create({
    data: {
      userId: member.id,
      medicineName: "vitamin D",
      symptomWord: "nausea",
      notedOn: "2026-10-05",
      shareLine: "",
      blank: false,
    },
  });
  await prisma.note.create({
    data: {
      userId: member.id,
      medicineName: "",
      symptomWord: "",
      notedOn: "2026-10-11",
      shareLine: "",
      blank: true,
    },
  });

  await enqueueSideNote(admin.id, { userId: member.id, medicineName: "vitamin D", symptomWord: "nausea" });
  const skippedRun = await processDueJobs();
  if (skippedRun.skipped !== 1) {
    throw new Error(`Seed expected the vitamin D job to skip while noteEnabled is off. Skipped ${skippedRun.skipped}.`);
  }

  await prisma.setting.update({ where: { key: "noteEnabled" }, data: { value: "true" } });
  await enqueueSideNote(admin.id, { userId: member.id, medicineName: "ibuprofen", symptomWord: "headache" });
  await enqueueSideNote(admin.id, { userId: member.id, medicineName: "vitamin D", symptomWord: "nausea" });
  await processDueJobs();

  const notes = await prisma.note.findMany({ where: { userId: member.id } });
  const ibuprofen = notes.filter((note) => note.medicineName === "ibuprofen" && note.symptomWord === "headache");
  const vitamin = notes.filter((note) => note.medicineName === "vitamin D" && note.symptomWord === "nausea");
  const blanks = notes.filter((note) => note.blank);
  const days = new Set(ibuprofen.map((note) => note.notedOn));
  if (ibuprofen.length !== 2 || days.size !== 2 || !ibuprofen.every((note) => note.shareLine === SHARE_SENTENCE)) {
    throw new Error("Seed fact failed: ibuprofen and headache on two days should carry the share sentence.");
  }
  if (vitamin.length !== 1 || vitamin[0].shareLine !== "") {
    throw new Error("Seed fact failed: vitamin D and nausea on one day should not carry the share sentence.");
  }
  if (blanks.length !== 1 || blanks[0].shareLine !== "") {
    throw new Error("Seed fact failed: exactly one blank note, with no share sentence.");
  }
  const skipped = await prisma.job.count({ where: { status: "skipped" } });
  if (skipped < 1) throw new Error("Seed fact failed: a skipped SIDE_NOTE job should remain on record.");

  await prisma.notification.createMany({
    data: [
      {
        userId: admin.id,
        title: "Office is open",
        body: "noteEnabled is on. SIDE_NOTE will file the share sentence only when a symptom word appears on two different days.",
      },
      {
        userId: staff.id,
        title: "Desk limits",
        body: "You can read daybooks and run the worker. You cannot edit roles or delete users. The server action refuses both.",
      },
      {
        userId: member.id,
        title: "Your daybook has a first page",
        body: "Ibuprofen and headache are on two days, so the share sentence is filed. Vitamin D and nausea are on one day, so that note stays quiet.",
        read: false,
      },
    ],
  });

  await prisma.blogPost.create({
    data: {
      slug: "exact-bottle-name",
      title: "Write the name the bottle already printed",
      excerpt: "Afterword compares the string you type. A capital letter is part of the name, not a typo for the job to fix.",
      authorName: "Nadia Rahman",
      published: true,
      publishedAt: new Date("2026-09-12T15:00:00.000Z"),
      content: article([
        "People shorten labels when they talk. The bottle does not. If the label says vitamin D, the daybook should say vitamin D, with the space and the capital D. Afterword stores that string and later asks whether the same string appears again.",
        "This is a clerical choice, not a clinical one. Two bottles can sound alike and still be different products. The job has no catalog and no permission to guess which one you meant. If the spelling changes, it is a new pair, and the two-day count starts over.",
        "Copy from the label in the light you actually have. Do not add a strength the label does not show, and do not drop a word the label does show. The share sentence, when it comes, should point at the same object you can hold up in a clinic room.",
        "A blank note is the exception. It has no name because you chose an empty line, and you only get one. It is not a guess at a medicine you forgot.",
      ]),
    },
  });

  await prisma.blogPost.create({
    data: {
      slug: "what-the-share-line-means",
      title: "What the share line means, and what it refuses to mean",
      excerpt: "The sentence is a reminder to show the note to a clinician. It is not a dose change, a stop order, or a diagnosis.",
      authorName: "Owen Blake",
      published: true,
      publishedAt: new Date("2026-09-26T15:00:00.000Z"),
      content: article([
        "Afterword can file one sentence: Share this note with your clinician. It appears when the same symptom word has been written on two different days for the same bottle name. That is the whole rule.",
        "The sentence does not say the medicine caused the word. Headache on two days beside ibuprofen is a pattern in your own notes, not a finding. A clinician can ask what else was happening. The daybook cannot.",
        "The sentence does not change a dose and does not tell you to stop. If you are frightened, in pain, or unsure whether to take the next dose, call a clinician or local emergency services. Do not wait for a job to finish.",
        "When the office turns noteEnabled off, the worker still accepts the job and then records a skip. The sentence is not written. Turning the flag back on does not invent history. A later job looks at the notes that are still there.",
      ]),
    },
  });

  await prisma.blogPost.create({
    data: {
      slug: "the-one-blank-note",
      title: "The one blank note",
      excerpt: "A daybook can hold a single empty line for a day that had no word. A second empty line is refused.",
      authorName: "Priya Sen",
      published: true,
      publishedAt: new Date("2026-10-03T15:00:00.000Z"),
      content: article([
        "Some days you open the page and have nothing precise to write. Afterword lets that day exist once, as a blank note: no bottle name, no symptom word, and no share sentence. The calendar still shows the date.",
        "The limit is deliberate. An empty daybook would teach the job nothing and would clutter the export. One blank line is a margin. Two would be a stack of missing pages.",
        "If you later remember a name and a word, edit a real note instead of turning the blank line into a half entry. Both fields stay empty, or both fields are filled. The form refuses a name without a word.",
      ]),
    },
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Priya Sen",
        role: "Daybook keeper",
        quote: "I type the name as the bottle prints it, then one word for the day. When the share line appears, I take the page to my clinician.",
        sortOrder: 1,
        published: true,
      },
      {
        name: "Owen Blake",
        role: "Desk staff",
        quote: "I can read the daybooks and run the worker. I cannot change a role or delete a person, and the office tells me so when I try.",
        sortOrder: 2,
        published: true,
      },
      {
        name: "Nadia Rahman",
        role: "Office admin",
        quote: "The flag is a switch. Off means the job records a skip and leaves the sentence unwritten.",
        sortOrder: 3,
        published: true,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Field notes",
        priceCents: 0,
        period: "forever",
        description: "A personal daybook for bottle names and symptom words. The zero is a label, not a receipt.",
        features: "Your own notes\nThe share sentence when two days match\nCSV export of your daybook\nOne blank note",
        highlighted: false,
        sortOrder: 1,
      },
      {
        name: "Shared desk",
        priceCents: 1800,
        period: "month",
        description: "A label for a clinic desk that reads the same daybooks. Afterword does not collect these cents.",
        features: "Staff can read every daybook\nThe worker can be run from the office\nStaff cannot edit roles\nStaff cannot delete users",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Practice shelf",
        priceCents: 6400,
        period: "month",
        description: "A label for a larger practice that wants the audit log and the flag in one place. Still not a checkout.",
        features: "Admin control of noteEnabled\nAudit of skips and refusals\nJournal, quotes, and price labels\nNo card is charged",
        highlighted: false,
        sortOrder: 3,
      },
    ],
  });

  await prisma.mediaAsset.createMany({
    data: [
      {
        name: "Afterword mark",
        path: "/brand/afterword-mark.svg",
        mime: "image/svg+xml",
        note: "The slate and amber mark used in the colophon.",
      },
      {
        name: "Sentence guide",
        path: "/guides/how-the-sentence-works.txt",
        mime: "text/plain",
        note: "A plain-text reminder of the only sentence the job can file.",
      },
    ],
  });

  await prisma.contactMessage.create({
    data: {
      name: "Jonah Ellison",
      email: "jonah@example.com",
      subject: "The blank note",
      message: "I wanted one empty line for a day when I did not have a word yet. Glad the daybook allows exactly one, and that it does not invent a sentence for it.",
      userId: null,
    },
  });

  console.log("Seeded Afterword.");
  console.log(`Ibuprofen / headache notes with the share sentence: ${ibuprofen.length}.`);
  console.log("Vitamin D / nausea share line is empty.");
  console.log("Blank notes: 1.");
  console.log(`Skipped jobs on record: ${skipped}. noteEnabled is on.`);
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
