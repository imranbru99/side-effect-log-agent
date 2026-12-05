import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Forbidden",
  description: "This account cannot open that Afterword page.",
};

export default function ForbiddenPage() {
  return (
    <article>
      <p className="kicker">Forbidden</p>
      <h1>This page is closed to this account.</h1>
      <p className="lede">
        Members do not open the office. Staff do not edit roles and do not delete users. If a control still appears, the server action refuses the change and writes the refusal to the audit log.
      </p>
      <div className="stack">
        <Link className="btn" href="/dashboard">
          Return to your daybook
        </Link>
        <Link className="btn btn-ghost" href="/">
          Public chapter
        </Link>
      </div>
    </article>
  );
}
