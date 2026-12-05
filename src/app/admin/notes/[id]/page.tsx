import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShareQuote, Title } from "@/components/bits";
import { DeleteNoteForm } from "@/components/forms";
import { longDay, stamp } from "@/lib/format";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Office note" };

export default async function AdminNotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const note = await prisma.note.findUnique({ where: { id }, include: { user: true } });
  if (!note) notFound();
  return (
    <article>
      <Title
        kicker={note.user.name}
        title={note.blank ? "Blank note" : note.medicineName}
        lede={`${longDay(note.notedOn)} · ${note.user.email}${note.blank ? "" : ` · ${note.symptomWord}`}`}
      />
      <ShareQuote line={note.shareLine} />
      <p className="muted">Updated {stamp(note.updatedAt)}.</p>
      <div className="stack">
        <Link className="btn" href={`/admin/notes/${note.id}/edit`}>
          Edit
        </Link>
        <Link className="btn btn-ghost" href="/admin/notes">
          All notes
        </Link>
      </div>
      <div style={{ marginTop: "1rem" }}>
        <DeleteNoteForm noteId={note.id} />
      </div>
    </article>
  );
}
