import Link from "next/link";

export default function SiteNotFound() {
  return (
    <article>
      <p className="kicker">Missing page</p>
      <h1>That page is not in the daybook.</h1>
      <p>The address does not match a public page or a journal post.</p>
      <Link className="btn" href="/">
        Return to the chapter page
      </Link>
    </article>
  );
}
