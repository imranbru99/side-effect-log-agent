"use client";

import Link from "next/link";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="quire">
      <main id="main" className="quire-grid">
        <div>
          <p className="kicker">Something slipped</p>
          <h1>This page did not finish.</h1>
          <p>The daybook is still here. Try the page again, or read the server note if the problem stays.</p>
          <div className="stack">
            <button className="btn" type="button" onClick={() => reset()}>
              Try again
            </button>
            <Link className="btn btn-ghost" href="/server-error">
              Server note
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
