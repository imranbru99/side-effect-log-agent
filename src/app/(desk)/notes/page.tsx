import type { Metadata } from "next";
import Link from "next/link";
import { Title } from "@/components/bits";
import { NoteTable } from "@/components/note-table";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Notes" };

export default async function NotesPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await requireUser();
  const { q } = await searchParams;
  const query = (q || "").trim();
  const notes = await prisma.note.findMany({
    where: { userId: user.id },
    orderBy: [{ notedOn: "desc" }, { createdAt: "desc" }],
  });
  const filtered = query
    ? notes.filter((note) =>
        `${note.medicineName} ${note.symptomWord}`.toLowerCase().includes(query.toLowerCase()),
      )
    : notes;

  return (
    <article>
      <Title kicker="Notes" title="Every line in your daybook." lede="Search matches the bottle name or the symptom word. Capitals stay as you typed them." />
      <form className="stack" action="/notes">
        <label className="field" style={{ margin: 0, flex: 1 }}>
          <span className="sr-only">Search notes</span>
          <input name="q" type="text" defaultValue={query} placeholder="ibuprofen or headache" />
        </label>
        <button className="btn" type="submit">
          Search
        </button>
        <Link className="btn btn-amber" href="/notes/new">
          New note
        </Link>
      </form>
      <NoteTable notes={filtered} base="/notes" />
    </article>
  );
}
