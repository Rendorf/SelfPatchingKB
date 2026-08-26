"use client";

import Link from "next/link";
import { GITHUB_URL } from "@/lib/site";
import { LocaleSelector, useI18n } from "@/lib/i18n";

export function Brand({ inverse = false }: { inverse?: boolean }) {
  const { t } = useI18n();
  return (
    <Link className={`brand ${inverse ? "brand-inverse" : ""}`} href="/" aria-label={t("nav.home")}>
      <span className="brand-mark" aria-hidden="true"><span /></span>
      <span>Self-Patching</span>
    </Link>
  );
}

export function SiteHeader({ inverse = false }: { inverse?: boolean }) {
  const { t } = useI18n();
  return (
    <header className={`site-header ${inverse ? "site-header-inverse" : ""}`}>
      <Brand inverse={inverse} />
      <nav className="desktop-nav" aria-label={t("nav.main")}>
        <Link href="/#about">{t("nav.about")}</Link>
        <Link href="/#paper">{t("nav.paper")}</Link>
        <Link href="/knowledge" data-metrica-goal="explore_knowledge">{t("nav.knowledge")}</Link>
        <Link href="/#contribute">{t("nav.contribute")}</Link>
        <a href={GITHUB_URL} target="_blank" rel="noreferrer" data-metrica-goal="open_github">GitHub <span aria-hidden="true">↗</span></a>
      </nav>
      <LocaleSelector inverse={inverse} compact />
      <a
        className={`header-action ${inverse ? "header-action-light" : ""}`}
        href="/downloads/Self_Patching_Approach_v2.docx"
        download
        data-metrica-goal="download_paper"
      >
        {t("nav.download")} <span aria-hidden="true">↓</span>
      </a>
      <details className="mobile-menu">
        <summary aria-label={t("nav.open")}><span /><span /></summary>
        <nav aria-label={t("nav.mobile")}>
          <LocaleSelector inverse={inverse} />
          <Link href="/#about">{t("nav.about")}</Link>
          <Link href="/#paper">{t("nav.paper")}</Link>
          <Link href="/knowledge" data-metrica-goal="explore_knowledge">{t("nav.knowledge")}</Link>
          <Link href="/#contribute">{t("nav.contribute")}</Link>
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" data-metrica-goal="open_github">GitHub ↗</a>
        </nav>
      </details>
    </header>
  );
}
