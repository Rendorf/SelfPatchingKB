"use client";

import Link from "next/link";
import { useCallback, useMemo, useRef, useState } from "react";
import { SiteHeader } from "@/app/components/SiteHeader";
import { FilterControls, filterResources, type FilterState } from "@/app/components/FilterControls";
import { FilterSheet } from "@/app/components/FilterSheet";
import { ResourceDetail } from "@/app/components/ResourceDetail";
import { ResourceVisual } from "@/app/components/ResourceVisual";
import { domainLabels, labelLanguage, labelTag, typeLabels, type SelfPatchingResource } from "@/lib/resources";
import { trackMetricaGoal } from "@/lib/yandex-metrica";

const initialFilters: FilterState = { domain: "all", language: "all", type: "all", tag: "all" };

export function BrowseClient({ resources }: { resources: SelfPatchingResource[] }) {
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
      return [resource.title, ...resource.creators, ...resource.tags]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery);
    });
  }, [filters, query, resources]);

  return (
    <main className="browse-shell">
      <SiteHeader />
      <section className="browse-intro">
        <div>
          <p className="eyebrow">Knowledge Base</p>
          <h1>Browse with intention.</h1>
          <p>Search the curated public collection by title, creator, or tag.</p>
          <p className="knowledge-curation-note">The Knowledge Base is a curated collection of possible entry points for exploration. Inclusion does not mean that every claim, method, or perspective within a resource is endorsed by Self-Patching.</p>
        </div>
        <Link className="text-link" href="/knowledge">Switch to Discover <span aria-hidden="true">→</span></Link>
      </section>
      <section className="browse-tools" aria-label="Browse controls">
        <label className="search-field">
          <span className="sr-only">Search resources</span>
          <span aria-hidden="true">⌕</span>
          <input className="ym-disable-keys" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search titles, creators, or tags" />
        </label>
        <div className="browse-desktop-filters"><FilterControls resources={resources} value={filters} onChange={setFilters} /></div>
        <button ref={filterTriggerRef} className="browse-filter-button" type="button" onClick={() => setFiltersOpen(true)}>Filters</button>
      </section>
      <div className="result-line"><p>{filtered.length} {filtered.length === 1 ? "resource" : "resources"}</p>{(query || Object.values(filters).some((value) => value !== "all")) && <button type="button" onClick={() => { setQuery(""); setFilters(initialFilters); }}>Clear all</button>}</div>
      {filtered.length > 0 ? (
        <section className="resource-grid" aria-label="Knowledge Base resources">
          {filtered.map((resource) => {
            const domain = resource.crossDomain ? "Cross-domain" : resource.domains.map((item) => domainLabels[item]).join(" · ");
            return (
              <article className="browse-card" key={resource.id}>
                <button type="button" onClick={() => { trackMetricaGoal("open_resource"); setSelected(resource); }} aria-label={`Open details for ${resource.title}`}>
                  <ResourceVisual resource={resource} />
                  <div className="browse-card-copy">
                    <div className="resource-card-topline"><span>{typeLabels[resource.type]}</span><span>{labelLanguage(resource.language)}</span></div>
                    <h2>{resource.title}</h2>
                    {resource.creators.length > 0 && <p>{resource.creators.join(", ")}</p>}
                    <p className="browse-domain">{domain || "Uncategorized"}</p>
                    <div className="tag-row">{resource.tags.slice(0, 3).map((tag) => <span key={tag}>{labelTag(tag)}</span>)}</div>
                  </div>
                </button>
              </article>
            );
          })}
        </section>
      ) : (
        <div className="empty-state empty-state-light"><h2>No resources found.</h2><p>Try a broader search or reset the filters.</p><button type="button" onClick={() => { setQuery(""); setFilters(initialFilters); }}>Reset search and filters</button></div>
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
