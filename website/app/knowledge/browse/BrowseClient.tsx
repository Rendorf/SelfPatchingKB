"use client";

import Link from "next/link";
import { useCallback, useMemo, useRef, useState } from "react";
import { SiteHeader } from "@/app/components/SiteHeader";
import { FilterControls, filterResources, type FilterState } from "@/app/components/FilterControls";
import { FilterSheet } from "@/app/components/FilterSheet";
import { ResourceDetail } from "@/app/components/ResourceDetail";
import { ResourceVisual } from "@/app/components/ResourceVisual";
import { type SelfPatchingResource } from "@/lib/resources";
import { trackMetricaGoal } from "@/lib/yandex-metrica";
import { useI18n } from "@/lib/i18n";

const initialFilters: FilterState = { domain: "all", language: "all", type: "all", tag: "all" };

export function BrowseClient({ resources }: { resources: SelfPatchingResource[] }) {
  const { t, labelDomain, labelLanguage, labelTag, labelType } = useI18n();
  const [filters, setFilters] = useState(initialFilters);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<SelfPatchingResource | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filterTriggerRef = useRef<HTMLButtonElement>(null);
  const closeFilters = useCallback(() => setFiltersOpen(false), []);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return filterResources(resources, filters).filter((resource) => {
      if (!normalizedQuery) return true;
      return [resource.title, ...resource.creators, ...resource.tags, ...resource.tags.map(labelTag), labelType(resource.type), labelLanguage(resource.language)]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery);
    });
  }, [filters, labelLanguage, labelTag, labelType, query, resources]);

  return (
    <main className="browse-shell">
      <SiteHeader />
      <section className="browse-intro">
        <div>
          <p className="eyebrow">{t("nav.knowledge")}</p>
          <h1>{t("kb.browseTitle")}</h1>
          <p>{t("kb.browseText")}</p>
          <p className="knowledge-curation-note">{t("kb.curation")}</p>
        </div>
        <Link className="text-link" href="/knowledge">{t("kb.switch")} <span aria-hidden="true">→</span></Link>
      </section>
      <section className="browse-tools" aria-label={t("kb.controls")}>
        <label className="search-field">
          <span className="sr-only">{t("kb.searchAria")}</span>
          <span aria-hidden="true">⌕</span>
          <input className="ym-disable-keys" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("kb.search")} />
        </label>
        <div className="browse-desktop-filters"><FilterControls resources={resources} value={filters} onChange={setFilters} /></div>
        <button ref={filterTriggerRef} className="browse-filter-button" type="button" onClick={() => setFiltersOpen(true)}>{t("kb.filters")}</button>
      </section>
      <div className="result-line"><p>{filtered.length} {filtered.length === 1 ? t("kb.resource") : t("kb.resources")}</p>{(query || Object.values(filters).some((value) => value !== "all")) && <button type="button" onClick={() => { setQuery(""); setFilters(initialFilters); }}>{t("kb.clear")}</button>}</div>
      {filtered.length > 0 ? (
        <section className="resource-grid" aria-label={t("kb.grid")}>
          {filtered.map((resource) => {
            const domain = resource.crossDomain ? t("domain.cross") : resource.domains.map(labelDomain).join(" · ");
            return (
              <article className="browse-card" key={resource.id}>
                <button type="button" onClick={() => { trackMetricaGoal("open_resource"); setSelected(resource); }} aria-label={`${t("kb.openDetails")} ${resource.title}`}>
                  <ResourceVisual resource={resource} />
                  <div className="browse-card-copy">
                    <div className="resource-card-topline"><span>{labelType(resource.type)}</span><span>{labelLanguage(resource.language)}</span></div>
                    <h2>{resource.title}</h2>
                    {resource.creators.length > 0 && <p>{resource.creators.join(", ")}</p>}
                    <p className="browse-domain">{domain || t("domain.uncategorized")}</p>
                    <div className="tag-row">{resource.tags.slice(0, 3).map((tag) => <span key={tag}>{labelTag(tag)}</span>)}</div>
                  </div>
                </button>
              </article>
            );
          })}
        </section>
      ) : (
        <div className="empty-state empty-state-light"><h2>{t("kb.notFound")}</h2><p>{t("kb.notFoundText")}</p><button type="button" onClick={() => { setQuery(""); setFilters(initialFilters); }}>{t("kb.resetSearch")}</button></div>
      )}

      {filtersOpen && (
        <FilterSheet
          resources={resources}
          value={filters}
          onChange={setFilters}
          onReset={() => setFilters(initialFilters)}
          onClose={closeFilters}
          resultCount={filtered.length}
          titleId="browse-filter-title"
          triggerRef={filterTriggerRef}
        />
      )}
      {selected && <ResourceDetail resource={selected} onClose={() => setSelected(null)} />}
    </main>
  );
}
