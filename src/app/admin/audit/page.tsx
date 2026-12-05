import type { Metadata } from "next";
import { Title } from "@/components/bits";
import { stamp } from "@/lib/format";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Audit" };

export default async function AuditPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const query = (q || "").trim();
  const rows = await prisma.auditLog.findMany({
    where: query
      ? { OR: [{ action: { contains: query } }, { entity: { contains: query } }, { detail: { contains: query } }] }
      : undefined,
    include: { actor: true },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return (
    <article>
      <Title kicker="Audit" title="What changed, and what was refused." lede="Role denials and skipped jobs are here beside ordinary edits. The newest 200 matching rows are shown." />
      <form className="stack" action="/admin/audit">
        <label className="field" style={{ margin: 0, flex: 1 }}>
          <span className="sr-only">Filter audit</span>
          <input name="q" type="text" defaultValue={query} placeholder="note.skip or roles" />
        </label>
        <button className="btn" type="submit">
          Filter
        </button>
      </form>
      <table className="ledger">
        <caption>Audit log</caption>
        <thead>
          <tr>
            <th>When</th>
            <th>Actor</th>
            <th>Action</th>
            <th>Detail</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{stamp(row.createdAt)}</td>
              <td>{row.actor?.email || "System"}</td>
              <td>
                {row.action}
                <div className="muted">
                  {row.entity} {row.entityId || ""}
                </div>
              </td>
              <td>{row.detail}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  );
}
