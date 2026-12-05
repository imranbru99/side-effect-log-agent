import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import type { SessionUser } from "@/lib/types";
import { logout } from "@/server/auth-actions";

const PUBLIC = [
  ["/", "Home"],
  ["/about", "About"],
  ["/how-it-works", "Method"],
  ["/features", "Features"],
  ["/pricing", "Labels"],
  ["/blog", "Journal"],
  ["/faq", "FAQ"],
  ["/contact", "Contact"],
] as const;

const COLPHON = [
  ["/disclaimer", "Disclaimer"],
  ["/privacy", "Privacy"],
  ["/terms", "Terms"],
  ["/accessibility", "Access"],
  ["/login", "Sign in"],
  ["/register", "Register"],
] as const;

export function SiteFrame({
  user,
  supportEmail,
  children,
}: {
  user: SessionUser | null;
  supportEmail: string;
  children: React.ReactNode;
}) {
  return (
    <div className="quire">
      <header className="chapter-head">
        <div>
          <Link className="wordmark" href="/">
            Afterword
          </Link>
          <p className="deck">The note you write after the day, in the spelling the bottle already uses.</p>
        </div>
        <div className="head-tools">
          <ThemeToggle />
          {user ? (
            <Link className="btn" href="/dashboard">
              Open daybook
            </Link>
          ) : (
            <Link className="btn" href="/login">
              Sign in
            </Link>
          )}
        </div>
      </header>
      <div className="quire-grid">
        <main id="main">{children}</main>
        <aside className="marginalia">
          <p>The only sentence this daybook files is: Share this note with your clinician.</p>
          <p>It does not change a dose, it does not tell you to stop a medicine, and it does not diagnose.</p>
          <p>
            <Link href="/how-it-works">How a note becomes that sentence</Link>
          </p>
          <p>Desk mail: {supportEmail}</p>
        </aside>
      </div>
      <nav className="colophon" aria-label="Public">
        {PUBLIC.map(([href, label]) => (
          <Link key={href} href={href}>
            {label}
          </Link>
        ))}
        {COLPHON.map(([href, label]) => (
          <Link key={href} href={href}>
            {label}
          </Link>
        ))}
        <a href="https://github.com/imranbru99">GitHub</a>
      </nav>
    </div>
  );
}

const DESK = [
  ["/dashboard", "Desk"],
  ["/notes", "Notes"],
  ["/notes/new", "New note"],
  ["/share", "Share line"],
  ["/calendar", "Calendar"],
  ["/export", "Export"],
  ["/guide", "Guide"],
  ["/notifications", "Notices"],
  ["/profile", "Profile"],
  ["/settings", "Preferences"],
] as const;

function current(path: string, href: string) {
  if (href === "/dashboard" || href === "/notes" || href === "/admin") return path === href;
  return path === href || path.startsWith(`${href}/`);
}

export function DeskFrame({
  user,
  path,
  children,
}: {
  user: SessionUser;
  path: string;
  children: React.ReactNode;
}) {
  return (
    <div className="catalog">
      <nav className="tab-row" aria-label="Daybook">
        {DESK.map(([href, label]) => (
          <Link key={href} className="tab" href={href} aria-current={current(path, href) ? "page" : undefined}>
            {label}
          </Link>
        ))}
        {user.role !== "USER" ? (
          <Link className="tab" href="/admin">
            Office
          </Link>
        ) : null}
      </nav>
      <div className="sheet">
        <div className="desk-meta">
          <p>
            <strong>{user.name}</strong> <span className="muted">{user.role}</span>
          </p>
          <div className="stack">
            <ThemeToggle />
            <form action={logout}>
              <button className="btn btn-ghost" type="submit">
                Sign out
              </button>
            </form>
          </div>
        </div>
        <main id="main">{children}</main>
      </div>
    </div>
  );
}

const OFFICE = [
  ["/admin", "01", "Overview"],
  ["/admin/charts", "02", "Charts"],
  ["/admin/notes", "03", "Notes"],
  ["/admin/users", "04", "People"],
  ["/admin/roles", "05", "Roles"],
  ["/admin/permissions", "06", "Permissions"],
  ["/admin/audit", "07", "Audit"],
  ["/admin/jobs", "08", "Jobs"],
  ["/admin/settings", "09", "Settings"],
  ["/admin/blog", "10", "Journal"],
  ["/admin/contacts", "11", "Messages"],
  ["/admin/testimonials", "12", "Quotes"],
  ["/admin/pricing", "13", "Prices"],
  ["/admin/media", "14", "Media"],
  ["/admin/notifications", "15", "Notices"],
] as const;

export function OfficeFrame({
  user,
  path,
  children,
}: {
  user: SessionUser;
  path: string;
  children: React.ReactNode;
}) {
  return (
    <div className="office">
      <div className="office-main">
        <div className="desk-meta">
          <p>
            Office <span className="muted">{user.name}</span>
          </p>
          <div className="stack">
            <Link className="btn btn-ghost" href="/dashboard">
              Your daybook
            </Link>
            <ThemeToggle />
            <form action={logout}>
              <button className="btn btn-ghost" type="submit">
                Sign out
              </button>
            </form>
          </div>
        </div>
        <main id="main">{children}</main>
      </div>
      <nav className="contents" aria-label="Office contents">
        <p>Contents</p>
        {OFFICE.map(([href, num, label]) => (
          <Link key={href} href={href} aria-current={current(path, href) ? "page" : undefined}>
            <span>{num}</span>
            <span>{label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
