"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#0c1422", color: "#e8eef6", fontFamily: "Georgia, serif", padding: "3rem" }}>
        <main id="main">
          <p style={{ letterSpacing: "0.14em", textTransform: "uppercase", color: "#f0b45a" }}>Afterword</p>
          <h1 style={{ fontSize: "3rem", fontWeight: 500 }}>The daybook hit a wall.</h1>
          <p style={{ maxWidth: "36rem", fontFamily: "Segoe UI, sans-serif" }}>
            A root error stopped the page. Your notes were not rewritten. Try again when you are ready.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{ background: "#f0b45a", color: "#1c1408", border: 0, padding: "0.6rem 0.9rem", font: "inherit" }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
