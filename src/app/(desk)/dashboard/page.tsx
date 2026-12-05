import type { Metadata } from "next";
import Link from "next/link";
import { Title } from "@/components/bits";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { SHARE_SENTENCE } from "@/lib/sentence";

export const metadata: Metadata = { title: "Desk" };

export default async function DashboardPage() {
  const user = await requireUser();
  const notes = await prisma.note.findMany({ where: { userId: user.id }, orderBy: { notedOn: "desc" } });
  const groups = new Map<string, { medicine: string; word: string; days: Set<string>; line: string; blank: boolean }>();
  for (const note of notes) {
    const key = note.blank ? `blank:${note.id}` : `${note.medicineName}\n${note.symptomWord}`;
    const current = groups.get(key) ?? {
      medicine: note.blank ? "Blank note" : note.medicineName,
      word: note.blank ? "" : note.symptomWord,
      days: new Set<string>(),
      line: "",
      blank: note.blank,
    };
    current.days.add(note.notedOn);
    if (note.shareLine === SHARE_SENTENCE) current.line = SHARE_SENTENCE;
    groups.set(key, current);
  }
  const unread = await prisma.notification.count({ where: { userId: user.id, read: false } });

  return (
    <article>
      <Title
        kicker="Desk"
        title={`Good day, ${user.name.split(" ")[0]}.`}
        lede="This page is your daybook only. The office, if you have it, holds everyone else."
      />
      <div className="metrics">
        <div className="metric">
          <strong>{notes.length}</strong>
          <span>Notes</span>
        </div>
        <div className="metric">
          <strong>{notes.filter((note) => note.shareLine === SHARE_SENTENCE).length}</strong>
          <span>With the share sentence</span>
        </div>
        <div className="metric">
          <strong>{notes.filter((note) => note.blank).length}</strong>
          <span>Blank notes</span>
        </div>
        <div className="metric">
          <strong>{unread}</strong>
          <span>Unread notices</span>
        </div>
      </div>
      <table className="ledger">
        <caption>Pairs in this daybook</caption>
        <thead>
          <tr>
            <th>Bottle name</th>
            <th>Word</th>
            <th>Different days</th>
            <th>Share line</th>
          </tr>
        </thead>
        <tbody>
          {[...groups.values()].map((group) => (
            <tr key={`${group.medicine}-${group.word}-${group.blank}`}>
              <td>{group.medicine}</td>
              <td>{group.word || "—"}</td>
              <td>{group.days.size}</td>
              <td>{group.line || "No share line"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {notes.length === 0 ? <p className="quiet">The page is empty. Write a bottle name and one word, or the single blank note.</p> : null}
      <div className="stack">
        <Link className="btn btn-amber" href="/notes/new">
          New note
        </Link>
        <Link className="btn btn-ghost" href="/share">
          Read the share line
        </Link>
      </div>
    </article>
  );
}
