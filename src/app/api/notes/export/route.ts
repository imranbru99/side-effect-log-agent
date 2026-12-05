import { toCsv } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return new Response("Sign in required.", { status: 401 });
  const notes = await prisma.note.findMany({
    where: { userId: user.id },
    orderBy: [{ notedOn: "asc" }, { medicineName: "asc" }],
  });
  const csv = toCsv(
    ["noted_on", "medicine_name", "symptom_word", "share_line", "blank"],
    notes.map((note) => [note.notedOn, note.medicineName, note.symptomWord, note.shareLine, note.blank ? "yes" : "no"]),
  );
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=afterword-notes.csv",
      "Cache-Control": "no-store",
    },
  });
}
