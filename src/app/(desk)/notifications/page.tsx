import type { Metadata } from "next";
import { Title } from "@/components/bits";
import { stamp } from "@/lib/format";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { markNotification } from "@/server/account-actions";

export const metadata: Metadata = { title: "Notices" };

export default async function NotificationsPage() {
  const user = await requireUser();
  const notes = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return (
    <article>
      <Title kicker="Notices" title="In-app only." lede="Afterword does not email these. A share line notice appears when the sentence is filed for a pair that did not have it yet." />
      {notes.some((note) => !note.read) ? (
        <form action={markNotification}>
          <input type="hidden" name="scope" value="all" />
          <button className="btn btn-ghost" type="submit">
            Mark all read
          </button>
        </form>
      ) : null}
      {notes.length === 0 ? <p className="quiet">No notices yet.</p> : null}
      {notes.map((note) => (
        <section key={note.id} style={{ borderTop: "1px solid var(--line)", padding: "0.8rem 0" }}>
          <h2>{note.title}</h2>
          <p>{note.body}</p>
          <p className="muted">
            {stamp(note.createdAt)} · {note.read ? "Read" : "Unread"}
          </p>
          {note.read ? null : (
            <form action={markNotification}>
              <input type="hidden" name="id" value={note.id} />
              <button className="btn btn-ghost" type="submit">
                Mark read
              </button>
            </form>
          )}
        </section>
      ))}
    </article>
  );
}
