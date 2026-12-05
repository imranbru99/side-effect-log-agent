import type { Metadata } from "next";
import Link from "next/link";
import { Title } from "@/components/bits";
import { stamp } from "@/lib/format";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Messages" };

export default async function ContactsPage() {
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <article>
      <Title kicker="Messages" title="Notes from the contact page." lede="They are stored here. Nothing is emailed." />
      {messages.length === 0 ? <p className="quiet">No messages yet.</p> : null}
      <table className="ledger">
        <caption>Contact messages</caption>
        <thead>
          <tr>
            <th>When</th>
            <th>From</th>
            <th>Subject</th>
          </tr>
        </thead>
        <tbody>
          {messages.map((message) => (
            <tr key={message.id}>
              <td>{stamp(message.createdAt)}</td>
              <td>
                <Link href={`/admin/contacts/${message.id}`}>{message.name}</Link>
                <div className="muted">{message.email}</div>
              </td>
              <td>{message.subject}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  );
}
