import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Title } from "@/components/bits";
import { stamp } from "@/lib/format";
import { prisma } from "@/lib/db";
import { deleteContact } from "@/server/admin-actions";

export const metadata: Metadata = { title: "Message" };

export default async function ContactDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const message = await prisma.contactMessage.findUnique({ where: { id } });
  if (!message) notFound();
  return (
    <article className="prose">
      <Title kicker={stamp(message.createdAt)} title={message.subject} lede={`${message.name} · ${message.email}`} />
      <p>{message.message}</p>
      <form action={deleteContact}>
        <input type="hidden" name="id" value={message.id} />
        <button className="btn btn-ghost" type="submit">
          Delete message
        </button>
      </form>
      <p>
        <Link href="/admin/contacts">All messages</Link>
      </p>
    </article>
  );
}
