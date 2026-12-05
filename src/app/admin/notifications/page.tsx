import type { Metadata } from "next";
import { Title } from "@/components/bits";
import { NoticeForm } from "@/components/forms";
import { stamp } from "@/lib/format";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Office notices" };

export default async function AdminNotificationsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const [people, notices] = await Promise.all([
    prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, email: true } }),
    prisma.notification.findMany({ orderBy: { createdAt: "desc" }, take: 40, include: { user: true } }),
  ]);
  return (
    <article>
      <Title kicker="Notices" title="Leave a note inside the app." lede="Choose one person or every active account. This does not send email." />
      {saved ? <p className="ok-note">Notice saved.</p> : null}
      <NoticeForm people={people} />
      <table className="ledger">
        <caption>Recent notices</caption>
        <thead>
          <tr>
            <th>When</th>
            <th>Person</th>
            <th>Title</th>
          </tr>
        </thead>
        <tbody>
          {notices.map((notice) => (
            <tr key={notice.id}>
              <td>{stamp(notice.createdAt)}</td>
              <td>{notice.user.email}</td>
              <td>
                {notice.title}
                <div className="muted">{notice.body}</div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  );
}
