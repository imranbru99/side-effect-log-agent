import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Server note",
  description: "What to do when an Afterword page fails on the server.",
};

export default function ServerErrorPage() {
  return (
    <article className="prose">
      <p className="kicker">Server note</p>
      <h1>The server stopped this page.</h1>
      <p>
        A failed page does not rewrite your notes and does not file the share sentence by itself. The SIDE_NOTE worker only runs from <code>npm run jobs</code> or from the office button, and only on jobs that are still pending.
      </p>
      <p>
        Refresh once. If you were saving a note, open the daybook list before you write it again, so you do not create a second copy of the same day. If the failure continues, tell the desk through the contact page and include the time.
      </p>
      <p>
        <Link href="/">Back to the chapter page</Link>
      </p>
    </article>
  );
}
