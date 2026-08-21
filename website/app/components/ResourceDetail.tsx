"use client";

import { useEffect, useRef } from "react";
import { domainLabels, labelTag, typeLabels, type SelfPatchingResource } from "@/lib/resources";
import { ResourceVisual } from "./ResourceVisual";

export function ResourceDetail({ resource, onClose }: { resource: SelfPatchingResource; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [onClose]);

  const domainText = resource.crossDomain
    ? "Cross-domain"
    : resource.domains.map((domain) => domainLabels[domain]).join(" · ");

  return (
    <div className="detail-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="detail-panel" role="dialog" aria-modal="true" aria-labelledby="detail-title">
        <button ref={closeRef} className="detail-close" type="button" onClick={onClose} aria-label="Close resource details">×</button>
        <div className="detail-visual-wrap"><ResourceVisual resource={resource} priority /></div>
        <div className="detail-content">
          <p className="resource-type-line">{typeLabels[resource.type]} · {resource.language?.toUpperCase() ?? "Language not listed"}</p>
          <h2 id="detail-title">{resource.title}</h2>
          {resource.creators.length > 0 && <p className="detail-creator">{resource.creators.join(", ")}</p>}
          <p className="detail-domain">{domainText || "Uncategorized"}</p>
          {resource.tags.length > 0 && (
            <div className="tag-row">{resource.tags.map((tag) => <span key={tag}>{labelTag(tag)}</span>)}</div>
          )}
          {resource.whyItMatters && (
            <section><h3>Why it is here</h3><p>{resource.whyItMatters}</p></section>
          )}
          {resource.sourceNote && (
            <section><h3>Source note</h3><p>{resource.sourceNote}</p></section>
          )}
          <dl className="detail-meta">
            <div><dt>Status</dt><dd>{labelTag(resource.status ?? "not listed")}</dd></div>
            <div><dt>Evidence</dt><dd>{labelTag(resource.evidenceLevel ?? "not assessed")}</dd></div>
            <div><dt>Repository type</dt><dd>{labelTag(resource.sourceType)}</dd></div>
          </dl>
          <p className="curation-note">Inclusion preserves a recommendation for review; it is not an endorsement.</p>
          <div className="detail-actions">
            {resource.sourceUrl && <a className="button button-primary" href={resource.sourceUrl} target="_blank" rel="noreferrer">Visit external source ↗</a>}
            {resource.githubUrl && <a className="button button-secondary" href={resource.githubUrl} target="_blank" rel="noreferrer">View on GitHub ↗</a>}
          </div>
        </div>
      </section>
    </div>
  );
}

