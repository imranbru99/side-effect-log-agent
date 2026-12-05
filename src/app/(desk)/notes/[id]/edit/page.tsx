import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Title } from "@/components/bits";
import { NoteForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Edit note" };

export default async function EditNotePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const note = await prisma.note.findFirst({ where: { id, userId: user.id } });
  if (!note) notFound();
  return (
    <article>
      <Title
        kicker="Edit"
        title="Correct the line."
        lede="Changing the bottle name or the word clears the share sentence on this note. A later SIDE_NOTE job can file it again if two days still match."
      />
      <NoteForm note={note} people={null} />
    </article>
  );
}
