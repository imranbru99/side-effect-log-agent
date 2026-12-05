import Link from "next/link";

export default function OfficeNotFound() {
  return (
    <article>
      <p className="kicker">Missing record</p>
      <h1>That office record is gone.</h1>
      <p>The link may be old. The list pages still have what remains.</p>
      <Link className="btn" href="/admin">
        Back to the office
      </Link>
    </article>
  );
}
