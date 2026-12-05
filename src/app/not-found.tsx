import Link from "next/link";

export default function NotFound() {
  return (
    <div className="quire">
      <main id="main" style={{ padding: "2rem 2.2rem" }}>
        <p className="kicker">Missing page</p>
        <h1>That page is not in the daybook.</h1>
        <p>The address does not match a public page, a note, or an office record.</p>
        <Link className="btn" href="/">
          Return to the chapter page
        </Link>
      </main>
    </div>
  );
}
