"use client";

import { useEffect, useRef } from "react";
import { domainLabels, labelLanguage, labelTag, meaningfulWhyItMatters, typeLabels, type SelfPatchingResource } from "@/lib/resources";
import { ResourceVisual } from "./ResourceVisual";

export function ResourceDetail({ resource, onClose }: { resource: SelfPatchingResource; onClose: () => void }) {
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
    ? "Cross-domain"
    : resource.domains.map((domain) => domainLabels[domain]).join(" · ");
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
        <button ref={closeRef} className="detail-close" type="button" onClick={onClose} aria-label="Close resource details">×</button>
        <div className="detail-visual-wrap"><ResourceVisual resource={resource} priority /></div>
        <div className="detail-content">
          <p className="resource-type-line">{typeLabels[resource.type]} · {labelLanguage(resource.language)}</p>
          <h2 id="detail-title">{resource.title}</h2>
          {resource.creators.length > 0 && <p className="detail-creator">{resource.creators.join(", ")}</p>}
          <p className="detail-domain">{domainText || "Uncategorized"}</p>
          {resource.tags.length > 0 && (
            <div className="tag-row">{resource.tags.map((tag) => <span key={tag}>{labelTag(tag)}</span>)}</div>
          )}
          {whyItMatters && <section><h3>Why it matters</h3><p>{whyItMatters}</p></section>}
          <div className="detail-actions">
            {resource.sourceUrl && <a className="button button-primary" href={resource.sourceUrl} target="_blank" rel="noreferrer" data-metrica-goal="external_source">Visit external source ↗</a>}
            {resource.githubUrl && <a className="button button-secondary" href={resource.githubUrl} target="_blank" rel="noreferrer" data-metrica-goal="open_github">View on GitHub ↗</a>}
          </div>
          <p className="detail-curation-note">Inclusion means a resource may be useful for exploration; it does not imply agreement with every claim or perspective it contains.</p>
        </div>
      </section>
    </div>
  );
}
