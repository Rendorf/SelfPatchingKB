"use client";

import { useEffect, useRef } from "react";
import { meaningfulWhyItMatters, type SelfPatchingResource } from "@/lib/resources";
import { ResourceVisual } from "./ResourceVisual";
import { useI18n } from "@/lib/i18n";

export function ResourceDetail({ resource, onClose }: { resource: SelfPatchingResource; onClose: () => void }) {
  const { t, labelDomain, labelLanguage, labelTag, labelType } = useI18n();
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!openerRef.current && document.activeElement instanceof HTMLElement) {
      openerRef.current = document.activeElement;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = panelRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
      const opener = openerRef.current;
      if (opener?.isConnected) window.requestAnimationFrame(() => opener.focus());
    };
  }, [onClose]);

  const domainText = resource.crossDomain
    ? t("domain.cross")
    : resource.domains.map(labelDomain).join(" · ");
  const whyItMatters = meaningfulWhyItMatters(resource);

  return (
    <div
      className="detail-backdrop"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
      onWheel={(event) => event.stopPropagation()}
      onTouchStart={(event) => event.stopPropagation()}
      onTouchEnd={(event) => event.stopPropagation()}
    >
      <section ref={panelRef} className="detail-panel" role="dialog" aria-modal="true" aria-labelledby="detail-title">
        <button ref={closeRef} className="detail-close" type="button" onClick={onClose} aria-label={t("detail.close")}>×</button>
        <div className="detail-visual-wrap"><ResourceVisual resource={resource} priority /></div>
        <div className="detail-content">
          <p className="resource-type-line">{labelType(resource.type)} · {labelLanguage(resource.language)}</p>
          <h2 id="detail-title">{resource.title}</h2>
          {resource.creators.length > 0 && <p className="detail-creator">{resource.creators.join(", ")}</p>}
          <p className="detail-domain">{domainText || t("domain.uncategorized")}</p>
          {resource.tags.length > 0 && (
            <div className="tag-row">{resource.tags.map((tag) => <span key={tag}>{labelTag(tag)}</span>)}</div>
          )}
          {whyItMatters && <section><h3>{t("home.why")}</h3><p>{whyItMatters}</p></section>}
          <div className="detail-actions">
            {resource.sourceUrl && <a className="button button-primary" href={resource.sourceUrl} target="_blank" rel="noreferrer" data-metrica-goal="external_source">{t("detail.visit")}</a>}
            {resource.githubUrl && <a className="button button-secondary" href={resource.githubUrl} target="_blank" rel="noreferrer" data-metrica-goal="open_github">{t("detail.github")}</a>}
          </div>
          <p className="detail-curation-note">{t("detail.note")}</p>
        </div>
      </section>
    </div>
  );
}
