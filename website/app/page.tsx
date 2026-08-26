"use client";

import Link from "next/link";
import { ContributionExperience } from "./components/ContributionExperience";
import { DomainGlyph } from "./components/DomainGlyph";
import { SiteFooter } from "./components/SiteFooter";
import { SiteHeader } from "./components/SiteHeader";
import { GITHUB_URL } from "@/lib/site";
import { meaningfulWhyItMatters, publicResources } from "@/lib/resources";
import { useI18n } from "@/lib/i18n";

const previewResource = publicResources.find((resource) => resource.id === "resource.book.mans-search-for-meaning-en")
  ?? publicResources[0];
const previewIndex = previewResource ? publicResources.findIndex((resource) => resource.id === previewResource.id) : -1;

export default function Home() {
  const { t, labelDomain, labelTag, labelType } = useI18n();
  const domains = (["physical", "intellectual", "existential"] as const).map((id) => ({
    id,
    title: labelDomain(id),
    description: t(`domain.${id}Text`),
  }));
  const growthSteps = [
    ["01", t("home.observe"), t("home.observeText")],
    ["02", t("home.reflect"), t("home.reflectText")],
    ["03", t("home.adjust"), t("home.adjustText")],
    ["04", t("home.practice"), t("home.practiceText")],
    ["05", t("home.review"), t("home.reviewText")],
  ];
  return (
    <main className="landing-shell">
      <SiteHeader />

      <section className="hero" id="about">
        <div className="hero-copy">
          <p className="eyebrow">{t("home.eyebrow")}</p>
          <h1>Self-Patching</h1>
          <p className="hero-subtitle">{t("home.subtitle")}</p>
          <p className="hero-intro">{t("home.intro")}</p>

          <div className="domain-row" aria-label={t("home.domainsAria")}>
            {domains.map((domain) => (
              <div className={`domain-card domain-${domain.id}`} key={domain.id}>
                <DomainGlyph domain={domain.id} />
                <div>
                  <h2>{domain.title}</h2>
                  <p>{domain.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="hero-actions">
            <Link className="button button-primary" href="/knowledge" data-metrica-goal="explore_knowledge">
              {t("home.explore")} <span aria-hidden="true">→</span>
            </Link>
            <a
              className="button button-secondary"
              href="/downloads/Self_Patching_Approach_v2.docx"
              download
              data-metrica-goal="download_paper"
            >
              {t("home.download")} <small>.docx</small> <span aria-hidden="true">↓</span>
            </a>
          </div>
          <p className="open-source-note">
            {t("home.openSource")}
            <a href={GITHUB_URL} target="_blank" rel="noreferrer" data-metrica-goal="open_github">{t("home.github")} <span aria-hidden="true">↗</span></a>
          </p>
        </div>

        <aside className="hero-preview" aria-label={t("home.preview")}>
          <div className="preview-topline">
            <span>{t("nav.knowledge")}</span>
            <span>{previewResource ? String(previewIndex + 1).padStart(2, "0") : "00"} / {publicResources.length}</span>
          </div>
          <div className="preview-image" role="img" aria-label={t("home.previewLandscape")}>
            <span className="preview-type">{previewResource ? labelType(previewResource.type) : t("home.curating")}</span>
            <span className="preview-sun" />
            <span className="preview-mountain preview-mountain-one" />
            <span className="preview-mountain preview-mountain-two" />
          </div>
          <div className="preview-body">
            <p className="preview-kicker">
              {previewResource?.domains.map(labelDomain).join(" · ") ?? t("home.curationProgress")}
            </p>
            <h2>{previewResource?.title ?? t("nav.knowledge")}</h2>
            {previewResource && previewResource.creators.length > 0 && <p>{previewResource.creators.join(", ")}</p>}
            {previewResource && previewResource.tags.length > 0 && (
              <div className="tag-row">{previewResource.tags.slice(0, 2).map((tag) => <span key={tag}>{labelTag(tag)}</span>)}</div>
            )}
            {previewResource && meaningfulWhyItMatters(previewResource) && (
              <div className="preview-note"><strong>{t("home.why")}</strong><p>{meaningfulWhyItMatters(previewResource)}</p></div>
            )}
            <Link href="/knowledge" data-metrica-goal="explore_knowledge">{t("home.openDiscovery")} <span aria-hidden="true">→</span></Link>
          </div>
        </aside>
      </section>

      <section className="growth-section" aria-labelledby="growth-title">
        <div className="section-heading">
          <p className="eyebrow">{t("home.cycleEyebrow")}</p>
          <h2 id="growth-title">{t("home.cycleTitle")}</h2>
          <p>
            {t("home.cycleIntro")}
            <span className="patch-explanation">{t("home.cycleShort")}</span>
          </p>
        </div>
        <ol className="growth-steps">
          {growthSteps.map(([number, title, description], index) => (
            <li key={title}>
              <span className="step-number">{number}</span>
              <span className="step-symbol" aria-hidden="true">{["○", "⌁", "≡", "↗", "↻"][index]}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ol>
        <blockquote>
          “{t("home.quote")}”
        </blockquote>
      </section>

      <section className="knowledge-invite" aria-labelledby="knowledge-title">
        <div>
          <p className="eyebrow">{t("home.territory")}</p>
          <h2 id="knowledge-title">{t("home.inviteTitle")}</h2>
        </div>
        <div>
          <p>{t("home.inviteText")}</p>
          <Link className="text-link" href="/knowledge" data-metrica-goal="explore_knowledge">{t("home.enter")} <span aria-hidden="true">→</span></Link>
        </div>
      </section>

      <section className="paper-section" id="paper" aria-labelledby="paper-title">
        <div className="paper-index">SP<br /><span>1.1</span></div>
        <div>
          <p className="eyebrow">{t("home.map")}</p>
          <h2 id="paper-title">{t("home.paperTitle")}</h2>
          <p>{t("home.paperText")}</p>
        </div>
        <a className="button button-secondary" href="/downloads/Self_Patching_Approach_v2.docx" download data-metrica-goal="download_paper">
          {t("home.downloadDocx")} <span aria-hidden="true">↓</span>
        </a>
      </section>

      <ContributionExperience />

      <SiteFooter />
    </main>
  );
}
