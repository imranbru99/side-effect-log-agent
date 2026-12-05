import type { Metadata } from "next";
import Link from "next/link";
import { Title } from "@/components/bits";
import { monthTitle, shiftMonth } from "@/lib/format";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Calendar" };

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const user = await requireUser();
  const params = await searchParams;
  const notes = await prisma.note.findMany({ where: { userId: user.id }, orderBy: { notedOn: "asc" } });
  const fallback = notes.at(-1)?.notedOn.slice(0, 7) || new Date().toISOString().slice(0, 7);
  const month = /^\d{4}-\d{2}$/.test(params.month || "") ? params.month! : fallback;
  const [yearText, monthText] = month.split("-");
  const year = Number(yearText);
  const monthNumber = Number(monthText);
  const first = new Date(Date.UTC(year, monthNumber - 1, 1));
  const start = first.getUTCDay();
  const count = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const cells: Array<{ day: number | null; iso: string }> = [];
  for (let i = 0; i < start; i += 1) cells.push({ day: null, iso: "" });
  for (let day = 1; day <= count; day += 1) {
    cells.push({
      day,
      iso: `${yearText}-${monthText}-${String(day).padStart(2, "0")}`,
    });
  }
  while (cells.length % 7 !== 0) cells.push({ day: null, iso: "" });
  const byDay = new Map<string, typeof notes>();
  for (const note of notes) {
    if (!note.notedOn.startsWith(month)) continue;
    byDay.set(note.notedOn, [...(byDay.get(note.notedOn) ?? []), note]);
  }
  const prev = shiftMonth(month, -1);
  const next = shiftMonth(month, 1);

  return (
    <article>
      <Title kicker="Calendar" title={monthTitle(month)} lede="Each cell lists the bottle name, or Blank note, for that day." />
      <div className="stack">
        <Link className="btn btn-ghost" href={`/calendar?month=${prev}`}>
          Previous
        </Link>
        <Link className="btn btn-ghost" href={`/calendar?month=${next}`}>
          Next
        </Link>
      </div>
      <div className="month" style={{ marginTop: "1rem" }}>
        {DAYS.map((label) => (
          <div className="dow" key={label}>
            {label}
          </div>
        ))}
        {cells.map((cell, index) => (
          <div className={cell.day ? "day-cell" : "day-cell empty"} key={`${cell.iso}-${index}`}>
            {cell.day ? <strong>{cell.day}</strong> : null}
            {(byDay.get(cell.iso) ?? []).map((note) => (
              <Link key={note.id} href={`/notes/${note.id}`}>
                {note.blank ? "Blank note" : `${note.medicineName} · ${note.symptomWord}`}
              </Link>
            ))}
          </div>
        ))}
      </div>
    </article>
  );
}
