import Link from "next/link";
import { GITHUB_URL } from "@/lib/site";

export function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link className={`brand ${inverse ? "brand-inverse" : ""}`} href="/" aria-label="Self-Patching home">
      <span className="brand-mark" aria-hidden="true"><span /></span>
      <span>Self-Patching</span>
    </Link>
  );
}

export function SiteHeader({ inverse = false }: { inverse?: boolean }) {
  return (
    <header className={`site-header ${inverse ? "site-header-inverse" : ""}`}>
      <Brand inverse={inverse} />
      <nav className="desktop-nav" aria-label="Main navigation">
        <Link href="/#about">About</Link>
        <Link href="/#paper">Paper</Link>
        <Link href="/knowledge" data-metrica-goal="explore_knowledge">Knowledge Base</Link>
        <Link href="/#contribute">Contribute</Link>
        <a href={GITHUB_URL} target="_blank" rel="noreferrer" data-metrica-goal="open_github">GitHub <span aria-hidden="true">↗</span></a>
      </nav>
      <a
        className={`header-action ${inverse ? "header-action-light" : ""}`}
        href="/downloads/Self_Patching_Approach_v2.docx"
        download
        data-metrica-goal="download_paper"
      >
        Download paper <span aria-hidden="true">↓</span>
      </a>
      <details className="mobile-menu">
        <summary aria-label="Open navigation"><span /><span /></summary>
        <nav aria-label="Mobile navigation">
          <Link href="/#about">About</Link>
          <Link href="/#paper">Paper</Link>
          <Link href="/knowledge" data-metrica-goal="explore_knowledge">Knowledge Base</Link>
          <Link href="/#contribute">Contribute</Link>
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" data-metrica-goal="open_github">GitHub ↗</a>
        </nav>
      </details>
    </header>
  );
}
