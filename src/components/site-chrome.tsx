import { Link } from "@tanstack/react-router";

export function GrooveMark() {
  return (
    <span className="groove-mark" aria-hidden="true">
      <span />
    </span>
  );
}

export function SiteHeader({ tone = "paper" }: { tone?: "paper" | "ink" }) {
  return (
    <header className={`groove-header is-${tone}`}>
      <Link to="/" className="groove-brand" aria-label="Groove home">
        <GrooveMark />
        <span>Groove</span>
      </Link>
      <nav className="groove-nav" aria-label="Primary">
        <Link to="/explore">Explore</Link>
        <a href="/#how-it-works">How it works</a>
        <Link to="/requests">Requests</Link>
      </nav>
      <Link to="/explore" className="groove-header__cta">
        Find a venue
      </Link>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="groove-footer">
      <div>
        <p className="groove-brand">
          <GrooveMark />
          <span>Groove</span>
        </p>
        <p>Book restaurants, parties, festivals and private rooms across South Africa.</p>
      </div>
      <p>Sample listings. Requests stay on this device until a host confirms them.</p>
    </footer>
  );
}
