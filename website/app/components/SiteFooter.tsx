"use client";

import Link from "next/link";
import { GITHUB_URL } from "@/lib/site";
import { AnalyticsPreferencesButton } from "./YandexMetrica";
import { useI18n } from "@/lib/i18n";

export function SiteFooter() {
  const { t } = useI18n();
  return (
    <footer className="site-footer">
      <div><strong>Self-Patching</strong><p>{t("footer.tagline")}</p></div>
      <div className="footer-principles"><span>{t("footer.calm")}</span><span>{t("footer.discovery")}</span><span>{t("footer.open")}</span></div>
      <nav className="footer-links" aria-label={t("footer.nav")}>
        <Link href="/privacy">{t("footer.privacy")}</Link>
        <Link href="/important-note">{t("footer.note")}</Link>
        <AnalyticsPreferencesButton />
        <a href={GITHUB_URL} target="_blank" rel="noreferrer" data-metrica-goal="open_github">GitHub ↗</a>
      </nav>
    </footer>
  );
}
