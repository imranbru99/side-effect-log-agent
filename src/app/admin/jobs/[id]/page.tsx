import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Title } from "@/components/bits";
import { stamp } from "@/lib/format";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Job" };

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const job = await prisma.job.findUnique({ where: { id }, include: { createdBy: true } });
  if (!job) notFound();
  let payload = job.payload;
  try {
    payload = JSON.stringify(JSON.parse(job.payload), null, 2);
  } catch {
    payload = job.payload;
  }
  return (
    <article>
      <Title kicker={job.type} title={job.status} lede={`Attempt ${job.attempts}. Created ${stamp(job.createdAt)} by ${job.createdBy?.email || "the system"}.`} />
      <h2>Result</h2>
      <p>{job.result || "No result text yet."}</p>
      {job.lastError ? <p className="alert">{job.lastError}</p> : null}
      <h2>Payload</h2>
      <pre>{payload}</pre>
      <p>
        <Link href="/admin/jobs">Back to the queue</Link>
      </p>
    </article>
  );
}
