import Link from "next/link";
import { GITHUB_URL } from "@/lib/site";
import { AnalyticsPreferencesButton } from "./YandexMetrica";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div><strong>Self-Patching</strong><p>A map for awareness. A knowledge base for exploration.</p></div>
      <div className="footer-principles"><span>Calm by design</span><span>Thoughtful discovery</span><span>Open and transparent</span></div>
      <nav className="footer-links" aria-label="Footer navigation">
        <Link href="/privacy">Privacy</Link>
        <Link href="/important-note">Important Note</Link>
        <AnalyticsPreferencesButton />
        <a href={GITHUB_URL} target="_blank" rel="noreferrer" data-metrica-goal="open_github">GitHub ↗</a>
      </nav>
    </footer>
  );
}
