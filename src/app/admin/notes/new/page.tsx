import type { Metadata } from "next";
import { Title } from "@/components/bits";
import { NoteForm } from "@/components/forms";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "New office note" };

export default async function AdminNewNotePage() {
  const people = await prisma.user.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });
  return (
    <article>
      <Title kicker="New note" title="Write into a daybook." lede="Choose the person first. The share sentence is still filed only by SIDE_NOTE." />
      <NoteForm people={people} />
    </article>
  );
}
