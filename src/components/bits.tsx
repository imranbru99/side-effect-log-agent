import { SHARE_SENTENCE } from "@/lib/sentence";

export function Title({ kicker, title, lede }: { kicker: string; title: string; lede?: string }) {
  return (
    <header className="page-title">
      <p className="kicker">{kicker}</p>
      <h1>{title}</h1>
      {lede ? <p className="lede">{lede}</p> : null}
    </header>
  );
}

export function Flash({ error, ok }: { error?: string; ok?: string }) {
  if (error) return <p className="alert" role="alert">{error}</p>;
  if (ok) return <p className="ok-note" role="status">{ok}</p>;
  return null;
}

export function ShareQuote({ line }: { line: string }) {
  if (line !== SHARE_SENTENCE) {
    return <p className="muted">No share line on this note.</p>;
  }
  return <blockquote className="sentence">{SHARE_SENTENCE}</blockquote>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="quiet">{children}</p>;
}
