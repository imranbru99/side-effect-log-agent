import type { Metadata } from "next";
import { Title } from "@/components/bits";
import { NoteTable } from "@/components/note-table";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Export" };

export default async function ExportPage() {
  const user = await requireUser();
  const notes = await prisma.note.findMany({
    where: { userId: user.id },
    orderBy: [{ notedOn: "asc" }, { medicineName: "asc" }],
  });
  return (
    <article>
      <Title
        kicker="Export"
        title="Your notes, as a CSV."
        lede="The file contains noted_on, medicine_name, symptom_word, share_line, and blank. It is your daybook only. Empty share lines stay empty."
      />
      <p>
        <a className="btn btn-amber" href="/api/notes/export">
          Download CSV
        </a>
      </p>
      <NoteTable notes={notes} base="/notes" />
    </article>
  );
}
