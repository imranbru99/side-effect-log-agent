import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShareQuote, Title } from "@/components/bits";
import { DeleteNoteForm } from "@/components/forms";
import { longDay, stamp } from "@/lib/format";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Note" };

export default async function NoteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const note = await prisma.note.findFirst({ where: { id, userId: user.id } });
  if (!note) notFound();
  return (
    <article>
      <Title
        kicker={longDay(note.notedOn)}
        title={note.blank ? "Blank note" : note.medicineName}
        lede={note.blank ? "This line has no bottle name and no symptom word." : `Symptom word: ${note.symptomWord}`}
      />
      <ShareQuote line={note.shareLine} />
      <p className="muted">Written {stamp(note.createdAt)}. Updated {stamp(note.updatedAt)}.</p>
      <div className="stack">
        <Link className="btn" href={`/notes/${note.id}/edit`}>
          Edit
        </Link>
        <Link className="btn btn-ghost" href="/notes">
          All notes
        </Link>
      </div>
      <div style={{ marginTop: "1.2rem" }}>
        <DeleteNoteForm noteId={note.id} />
      </div>
    </article>
  );
}
