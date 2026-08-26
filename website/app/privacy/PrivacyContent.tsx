"use client";

import Link from "next/link";
import { SiteFooter } from "@/app/components/SiteFooter";
import { SiteHeader } from "@/app/components/SiteHeader";
import { useI18n } from "@/lib/i18n";

export function PrivacyContent() {
  const { t } = useI18n();
  return (
    <main className="policy-shell">
      <SiteHeader />
      <article className="policy-page">
        <p className="eyebrow">{t("privacy.eyebrow")}</p>
        <h1>{t("privacy.title")}</h1>
        <p className="policy-lead">{t("privacy.lead")}</p>
        <section><h2>{t("privacy.submitTitle")}</h2><p>{t("privacy.submitText")}</p></section>
        <section><h2>{t("privacy.processTitle")}</h2><p>{t("privacy.process1")}</p><p>{t("privacy.process2")}</p></section>
        <section>
          <h2>{t("privacy.analyticsTitle")}</h2>
          <p>{t("privacy.analytics1")}</p><p>{t("privacy.analytics2")}</p><p>{t("privacy.analytics3")}</p><p>{t("privacy.analytics4")}</p>
        </section>
        <section>
          <h2>{t("privacy.questions")}</h2>
          <p>{t("privacy.questions1")} <Link href="/#contribute">{t("privacy.form")}</Link> {t("privacy.questions2")}</p>
        </section>
      </article>
      <SiteFooter />
    </main>
  );
}
