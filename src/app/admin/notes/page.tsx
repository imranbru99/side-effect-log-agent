import type { Metadata } from "next";
import Link from "next/link";
import { Title } from "@/components/bits";
import { NoteTable } from "@/components/note-table";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "All notes" };

export default async function AdminNotesPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const query = (q || "").trim().toLowerCase();
  const notes = await prisma.note.findMany({
    include: { user: { select: { name: true, email: true } } },
    orderBy: [{ notedOn: "desc" }, { createdAt: "desc" }],
  });
  const filtered = query
    ? notes.filter((note) =>
        `${note.medicineName} ${note.symptomWord} ${note.user.name} ${note.user.email}`.toLowerCase().includes(query),
      )
    : notes;
  return (
    <article>
      <Title kicker="Notes" title="Every daybook." lede="Office edits use the same rules as a personal note: exact bottle name, one word, one blank note per person." />
      <form className="stack" action="/admin/notes">
        <label className="field" style={{ margin: 0, flex: 1 }}>
          <span className="sr-only">Search all notes</span>
          <input name="q" type="text" defaultValue={q || ""} placeholder="Name, word, or person" />
        </label>
        <button className="btn" type="submit">
          Search
        </button>
        <Link className="btn btn-amber" href="/admin/notes/new">
          New note
        </Link>
      </form>
      <NoteTable notes={filtered} base="/admin/notes" />
    </article>
  );
}
