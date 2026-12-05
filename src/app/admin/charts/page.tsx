import type { Metadata } from "next";
import { Title } from "@/components/bits";
import { prisma } from "@/lib/db";
import { SHARE_SENTENCE } from "@/lib/sentence";

export const metadata: Metadata = { title: "Charts" };

function Bars({ rows }: { rows: { label: string; count: number }[] }) {
  const max = Math.max(1, ...rows.map((row) => row.count));
  if (rows.length === 0) return <p className="quiet">Nothing to chart yet.</p>;
  return (
    <div>
      {rows.map((row) => (
        <div className="bar-row" key={row.label}>
          <span>{row.label}</span>
          <div className="bar-track" aria-hidden="true">
            <div className="bar" style={{ width: `${Math.round((row.count / max) * 100)}%` }} />
          </div>
          <span>{row.count}</span>
        </div>
      ))}
    </div>
  );
}

export default async function ChartsPage() {
  const [notes, jobs] = await Promise.all([
    prisma.note.findMany({ select: { medicineName: true, blank: true, shareLine: true } }),
    prisma.job.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const medicine = new Map<string, number>();
  for (const note of notes) {
    const label = note.blank ? "(blank note)" : note.medicineName || "(unnamed)";
    medicine.set(label, (medicine.get(label) ?? 0) + 1);
  }
  const medicineRows = [...medicine.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);
  const jobRows = jobs
    .map((row) => ({ label: row.status, count: row._count._all }))
    .sort((a, b) => b.count - a.count);
  const withLine = notes.filter((note) => note.shareLine === SHARE_SENTENCE).length;
  const without = notes.length - withLine;

  return (
    <article>
      <Title kicker="Charts" title="What the daybooks are holding." lede="Bars are counts, not clinical scores. A longer bar only means more notes." />
      <h2>Notes by bottle name</h2>
      <Bars rows={medicineRows} />
      <table className="ledger">
        <caption>Same counts as the bars</caption>
        <thead>
          <tr>
            <th>Name</th>
            <th>Notes</th>
          </tr>
        </thead>
        <tbody>
          {medicineRows.map((row) => (
            <tr key={row.label}>
              <td>{row.label}</td>
              <td>{row.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>Jobs by status</h2>
      <Bars rows={jobRows} />
      <h2>Share sentence</h2>
      <Bars
        rows={[
          { label: "Sentence filed", count: withLine },
          { label: "No share line", count: without },
        ]}
      />
    </article>
  );
}
