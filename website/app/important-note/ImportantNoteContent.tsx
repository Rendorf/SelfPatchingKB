"use client";

import { SiteFooter } from "@/app/components/SiteFooter";
import { SiteHeader } from "@/app/components/SiteHeader";
import { useI18n } from "@/lib/i18n";

export function ImportantNoteContent() {
  const { t } = useI18n();
  return (
    <main className="policy-shell">
      <SiteHeader />
      <article className="policy-page policy-page-short">
        <p className="eyebrow">{t("note.eyebrow")}</p>
        <h1>{t("note.title")}</h1>
        <p className="policy-lead">{t("note.lead")}</p>
        <p>{t("note.p1")}</p>
        <p>{t("note.p2")}</p>
      </article>
      <SiteFooter />
    </main>
  );
}
