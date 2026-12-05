import type { Metadata } from "next";
import Link from "next/link";
import { Title } from "@/components/bits";
import { stamp } from "@/lib/format";
import { prisma } from "@/lib/db";
import { SHARE_SENTENCE } from "@/lib/sentence";

export const metadata: Metadata = { title: "Office" };

export default async function AdminHomePage() {
  const [people, notes, shareLines, blanks, pending, skipped, messages, posts, audits] = await Promise.all([
    prisma.user.count(),
    prisma.note.count(),
    prisma.note.count({ where: { shareLine: SHARE_SENTENCE } }),
    prisma.note.count({ where: { blank: true } }),
    prisma.job.count({ where: { status: "pending" } }),
    prisma.job.count({ where: { status: "skipped" } }),
    prisma.contactMessage.count(),
    prisma.blogPost.count({ where: { published: true } }),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { actor: true } }),
  ]);

  const metrics = [
    [people, "People"],
    [notes, "Notes"],
    [shareLines, "Share sentences"],
    [blanks, "Blank notes"],
    [pending, "Pending jobs"],
    [skipped, "Skipped jobs"],
    [messages, "Messages"],
    [posts, "Published posts"],
  ];

  return (
    <article>
      <Title
        kicker="Overview"
        title="The office desk."
        lede="Counts from this install. Charts sit on the next page. The worker lives with the jobs."
      />
      <div className="metrics">
        {metrics.map(([value, label]) => (
          <div className="metric" key={label}>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <div className="stack">
        <Link className="btn btn-amber" href="/admin/jobs">
          Run or read jobs
        </Link>
        <Link className="btn btn-ghost" href="/admin/charts">
          Open charts
        </Link>
      </div>
      <h2>Latest audit</h2>
      <table className="ledger">
        <caption>Recent audit rows</caption>
        <thead>
          <tr>
            <th>When</th>
            <th>Action</th>
            <th>Detail</th>
          </tr>
        </thead>
        <tbody>
          {audits.map((row) => (
            <tr key={row.id}>
              <td>{stamp(row.createdAt)}</td>
              <td>{row.action}</td>
              <td>
                {row.detail} {row.actor ? <span className="muted">· {row.actor.email}</span> : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  );
}
