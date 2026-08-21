"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Brand } from "@/app/components/SiteHeader";
import { FilterControls, filterResources, type FilterState } from "@/app/components/FilterControls";
import { ResourceDetail } from "@/app/components/ResourceDetail";
import { ResourceVisual } from "@/app/components/ResourceVisual";
import { domainLabels, labelTag, typeLabels, type SelfPatchingResource } from "@/lib/resources";

const emptyFilters: FilterState = { domain: "all", type: "all", tag: "all" };

export function KnowledgeExplorer({ resources, initialFilters }: { resources: SelfPatchingResource[]; initialFilters: FilterState }) {
  const [filters, setFilters] = useState(initialFilters);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<SelfPatchingResource | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const touchStart = useRef<number | null>(null);
  const wheelLocked = useRef(false);

  const filtered = useMemo(() => filterResources(resources, filters), [resources, filters]);
  const current = filtered[index];

  const changeFilters = useCallback((nextFilters: FilterState) => {
    setFilters(nextFilters);
    setIndex(0);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.domain !== "all") params.set("domain", filters.domain);
    if (filters.type !== "all") params.set("type", filters.type);
    if (filters.tag !== "all") params.set("tag", filters.tag);
    const query = params.toString();
    window.history.replaceState(null, "", query ? `/knowledge?${query}` : "/knowledge");
  }, [filters]);

  const previous = useCallback(() => {
    setIndex((value) => Math.max(0, value - 1));
  }, []);
  const next = useCallback(() => {
    setIndex((value) => Math.min(filtered.length - 1, value + 1));
  }, [filtered.length]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (selected || filtersOpen) return;
      if ((event.target as HTMLElement | null)?.closest("button, a, input, select, textarea")) return;
      if (event.key === "ArrowDown" || event.key === "ArrowRight" || event.key === "PageDown") {
        event.preventDefault();
        next();
      }
      if (event.key === "ArrowUp" || event.key === "ArrowLeft" || event.key === "PageUp") {
        event.preventDefault();
        previous();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [filtersOpen, next, previous, selected]);

  const onWheel = (event: React.WheelEvent) => {
    if (Math.abs(event.deltaY) < 22 || wheelLocked.current || selected) return;
    if ((event.target as HTMLElement).closest("button, a, input, select, textarea")) return;
    wheelLocked.current = true;
    if (event.deltaY > 0) next();
    else previous();
    window.setTimeout(() => { wheelLocked.current = false; }, 380);
  };

  const onTouchStart = (event: React.TouchEvent) => {
    touchStart.current = event.touches[0]?.clientY ?? null;
  };
  const onTouchEnd = (event: React.TouchEvent) => {
    if (touchStart.current === null) return;
    const end = event.changedTouches[0]?.clientY ?? touchStart.current;
    const delta = touchStart.current - end;
    if (Math.abs(delta) > 48) {
      if (delta > 0) next();
      else previous();
    }
    touchStart.current = null;
  };

  const domainText = current?.crossDomain
    ? "Cross-domain"
    : current?.domains.map((domain) => domainLabels[domain]).join(" · ");

  return (
    <main className="knowledge-shell" onWheel={onWheel} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <header className="knowledge-mobile-header">
        <Brand inverse />
        <button type="button" onClick={() => setFiltersOpen(true)} aria-label="Open filters">Filters</button>
      </header>

      <aside className="knowledge-rail">
        <Brand inverse />
        <nav aria-label="Knowledge Base navigation">
          <Link className="active" href="/knowledge"><span aria-hidden="true">◉</span>Discover</Link>
          <Link href="/knowledge/browse"><span aria-hidden="true">▦</span>Browse</Link>
          <Link href="/"><span aria-hidden="true">ⓘ</span>About</Link>
        </nav>
        <a className="rail-github" href="https://github.com/Rendorf/SelfPatchingKB" target="_blank" rel="noreferrer">GitHub ↗</a>
      </aside>

      <section className="discover-stage">
        <div className="discover-heading">
          <div><p className="eyebrow">Reels mechanics. Reflective intent.</p><h1>Knowledge Base</h1></div>
          <Link href="/knowledge/browse">Browse all <span aria-hidden="true">↗</span></Link>
        </div>
        <FilterControls resources={resources} value={filters} onChange={changeFilters} />

        {current ? (
          <div className="discover-card-wrap" aria-live="polite">
            <article className="discover-card" key={current.id}>
              <ResourceVisual resource={current} priority />
              <div className="discover-card-overlay">
                <div className="resource-card-topline">
                  <span>{typeLabels[current.type]}</span>
                  <span>{index + 1} / {filtered.length}</span>
                </div>
                <div className="discover-card-copy">
                  <p className="resource-domain">{domainText || "Uncategorized"}</p>
                  <h2>{current.title}</h2>
                  {current.creators.length > 0 && <p className="resource-creator">{current.creators.join(", ")}</p>}
                  {current.tags.length > 0 && <div className="tag-row">{current.tags.slice(0, 4).map((tag) => <span key={tag}>{labelTag(tag)}</span>)}</div>}
                  {current.whyItMatters && <div className="card-why"><strong>Why it is here</strong><p>{current.whyItMatters}</p></div>}
                  <div className="discover-actions">
                    <button className="button button-discover" type="button" onClick={() => setSelected(current)}>Explore <span aria-hidden="true">→</span></button>
                    {current.sourceUrl && <a href={current.sourceUrl} target="_blank" rel="noreferrer">Source ↗</a>}
                  </div>
                </div>
              </div>
            </article>
            <div className="discover-controls" aria-label="Resource navigation">
              <button type="button" onClick={previous} disabled={index === 0} aria-label="Previous resource">← <span>Previous</span></button>
              <p><span aria-hidden="true">↑</span> Swipe up or use arrow keys</p>
              <button type="button" onClick={next} disabled={index === filtered.length - 1} aria-label="Next resource"><span>Next</span> →</button>
            </div>
          </div>
        ) : (
          <div className="empty-state"><h2>No resources match these filters.</h2><p>Reset the filters to continue exploring.</p><button type="button" onClick={() => changeFilters(emptyFilters)}>Reset filters</button></div>
        )}
      </section>

      {filtersOpen && (
        <div className="filter-sheet-backdrop" role="presentation">
          <section className="filter-sheet" role="dialog" aria-modal="true" aria-labelledby="filter-title">
            <header><button type="button" onClick={() => setFiltersOpen(false)} aria-label="Close filters">×</button><h2 id="filter-title">Filters</h2><button type="button" onClick={() => changeFilters(emptyFilters)}>Reset</button></header>
            <FilterControls resources={resources} value={filters} onChange={changeFilters} variant="sheet" />
            <button className="button button-primary filter-apply" type="button" onClick={() => setFiltersOpen(false)}>Show {filtered.length} resources</button>
          </section>
        </div>
      )}
      {selected && <ResourceDetail resource={selected} onClose={() => setSelected(null)} />}
    </main>
  );
}
