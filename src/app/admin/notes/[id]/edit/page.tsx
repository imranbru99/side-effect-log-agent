import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Title } from "@/components/bits";
import { NoteForm } from "@/components/forms";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Edit office note" };

export default async function AdminEditNotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [note, people] = await Promise.all([
    prisma.note.findUnique({ where: { id } }),
    prisma.user.findMany({
      where: { active: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, email: true },
    }),
  ]);
  if (!note) notFound();
  return (
    <article>
      <Title kicker="Edit" title="Correct this line." lede="Moving the note to another person requeues both the old pair and the new pair." />
      <NoteForm note={note} people={people} />
    </article>
  );
}
