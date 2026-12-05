import type { Metadata } from "next";
import Link from "next/link";
import { Title } from "@/components/bits";
import { stamp } from "@/lib/format";
import { prisma } from "@/lib/db";
import { runJobs } from "@/server/admin-actions";

export const metadata: Metadata = { title: "Jobs" };

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ ran?: string; completed?: string; skipped?: string; failed?: string }>;
}) {
  const query = await searchParams;
  const jobs = await prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 100, include: { createdBy: true } });
  return (
    <article>
      <Title
        kicker="Jobs"
        title="The SIDE_NOTE queue."
        lede="Pending rows wait here. This button runs the same worker as npm run jobs. A skip means noteEnabled was off and the sentence was not written."
      />
      {query.ran ? (
        <p className="ok-note">
          Processed {query.ran}. Completed {query.completed || "0"}. Skipped {query.skipped || "0"}. Failed {query.failed || "0"}.
        </p>
      ) : null}
      <form action={runJobs}>
        <button className="btn btn-amber" type="submit">
          Run the SIDE_NOTE worker
        </button>
      </form>
      <table className="ledger">
        <caption>Recent jobs</caption>
        <thead>
          <tr>
            <th>When</th>
            <th>Type</th>
            <th>Status</th>
            <th>Result</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job.id}>
              <td>
                <Link href={`/admin/jobs/${job.id}`}>{stamp(job.createdAt)}</Link>
              </td>
              <td>{job.type}</td>
              <td>{job.status}</td>
              <td>{job.result || job.lastError || "Waiting"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  );
}
