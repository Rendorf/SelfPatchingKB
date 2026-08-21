"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SiteHeader } from "@/app/components/SiteHeader";
import { FilterControls, filterResources, type FilterState } from "@/app/components/FilterControls";
import { ResourceDetail } from "@/app/components/ResourceDetail";
import { ResourceVisual } from "@/app/components/ResourceVisual";
import { domainLabels, labelTag, typeLabels, type SelfPatchingResource } from "@/lib/resources";

const initialFilters: FilterState = { domain: "all", type: "all", tag: "all" };

export function BrowseClient({ resources }: { resources: SelfPatchingResource[] }) {
  const [filters, setFilters] = useState(initialFilters);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<SelfPatchingResource | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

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
        <div><p className="eyebrow">Knowledge Base</p><h1>Browse with intention.</h1><p>Search the canonical collection by title, creator, or tag.</p></div>
        <Link className="text-link" href="/knowledge">Switch to Discover <span aria-hidden="true">→</span></Link>
      </section>
      <section className="browse-tools" aria-label="Browse controls">
        <label className="search-field">
          <span className="sr-only">Search resources</span>
          <span aria-hidden="true">⌕</span>
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search titles, creators, or tags" />
        </label>
        <div className="browse-desktop-filters"><FilterControls resources={resources} value={filters} onChange={setFilters} /></div>
        <button className="browse-filter-button" type="button" onClick={() => setFiltersOpen(true)}>Filters</button>
      </section>
      <div className="result-line"><p>{filtered.length} {filtered.length === 1 ? "resource" : "resources"}</p>{(query || Object.values(filters).some((value) => value !== "all")) && <button type="button" onClick={() => { setQuery(""); setFilters(initialFilters); }}>Clear all</button>}</div>
      {filtered.length > 0 ? (
        <section className="resource-grid" aria-label="Knowledge Base resources">
          {filtered.map((resource) => {
            const domain = resource.crossDomain ? "Cross-domain" : resource.domains.map((item) => domainLabels[item]).join(" · ");
            return (
              <article className="browse-card" key={resource.id}>
                <button type="button" onClick={() => setSelected(resource)} aria-label={`Open details for ${resource.title}`}>
                  <ResourceVisual resource={resource} />
                  <div className="browse-card-copy">
                    <div className="resource-card-topline"><span>{typeLabels[resource.type]}</span><span>{resource.language?.toUpperCase()}</span></div>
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
        <div className="filter-sheet-backdrop" role="presentation">
          <section className="filter-sheet" role="dialog" aria-modal="true" aria-labelledby="browse-filter-title">
            <header><button type="button" onClick={() => setFiltersOpen(false)} aria-label="Close filters">×</button><h2 id="browse-filter-title">Filters</h2><button type="button" onClick={() => setFilters(initialFilters)}>Reset</button></header>
            <FilterControls resources={resources} value={filters} onChange={setFilters} variant="sheet" />
            <button className="button button-primary filter-apply" type="button" onClick={() => setFiltersOpen(false)}>Show {filtered.length} resources</button>
          </section>
        </div>
      )}
      {selected && <ResourceDetail resource={selected} onClose={() => setSelected(null)} />}
    </main>
  );
}

