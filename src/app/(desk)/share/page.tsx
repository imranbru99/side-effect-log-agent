import type { Metadata } from "next";
import Link from "next/link";
import { Title } from "@/components/bits";
import { longDay } from "@/lib/format";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { SHARE_SENTENCE } from "@/lib/sentence";

export const metadata: Metadata = { title: "Share line" };

export default async function SharePage() {
  const user = await requireUser();
  const notes = await prisma.note.findMany({ where: { userId: user.id }, orderBy: { notedOn: "asc" } });
  const filed = notes.filter((note) => note.shareLine === SHARE_SENTENCE);
  const quiet = notes.filter((note) => note.shareLine !== SHARE_SENTENCE);
  const groups = new Map<string, typeof filed>();
  for (const note of filed) {
    const key = `${note.medicineName}\n${note.symptomWord}`;
    groups.set(key, [...(groups.get(key) ?? []), note]);
  }

  return (
    <article>
      <Title
        kicker="Share line"
        title="The sentence, when it exists."
        lede="A share line appears only after the same symptom word is written on two different days for the same bottle name. It asks you to show the note to a clinician. It does not change a dose, tell you to stop a medicine, or diagnose."
      />
      {filed.length === 0 ? <p className="quiet">No share line is filed in this daybook.</p> : null}
      {[...groups.entries()].map(([key, rows]) => (
        <section key={key}>
          <h2>
            {rows[0].medicineName} · {rows[0].symptomWord}
          </h2>
          <blockquote className="sentence">{SHARE_SENTENCE}</blockquote>
          <ul>
            {rows.map((note) => (
              <li key={note.id}>
                <Link href={`/notes/${note.id}`}>{longDay(note.notedOn)}</Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <h2>Notes without the sentence</h2>
      {quiet.length === 0 ? <p className="muted">Every note in this daybook carries the share line.</p> : null}
      <ul>
        {quiet.map((note) => (
          <li key={note.id}>
            <Link href={`/notes/${note.id}`}>
              {longDay(note.notedOn)} — {note.blank ? "Blank note" : `${note.medicineName}, ${note.symptomWord}`}
            </Link>
          </li>
        ))}
      </ul>
    </article>
  );
}
