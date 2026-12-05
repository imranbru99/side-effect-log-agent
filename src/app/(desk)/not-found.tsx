import Link from "next/link";

export default function DeskNotFound() {
  return (
    <article>
      <p className="kicker">Missing note</p>
      <h1>That line is not in your daybook.</h1>
      <p>It may belong to someone else, or it may have been removed.</p>
      <Link className="btn" href="/notes">
        Back to your notes
      </Link>
    </article>
  );
}
