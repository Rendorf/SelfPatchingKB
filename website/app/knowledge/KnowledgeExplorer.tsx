"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Brand } from "@/app/components/SiteHeader";
import { FilterControls, filterResources, type FilterState } from "@/app/components/FilterControls";
import { FilterSheet } from "@/app/components/FilterSheet";
import { ResourceDetail } from "@/app/components/ResourceDetail";
import { ResourceVisual } from "@/app/components/ResourceVisual";
import { meaningfulWhyItMatters, type SelfPatchingResource } from "@/lib/resources";
import { trackMetricaGoal } from "@/lib/yandex-metrica";
import { LocaleSelector, useI18n } from "@/lib/i18n";

const emptyFilters: FilterState = { domain: "all", language: "all", type: "all", tag: "all" };

export function KnowledgeExplorer({ resources, initialFilters }: { resources: SelfPatchingResource[]; initialFilters: FilterState }) {
  const { t, labelDomain, labelTag, labelType } = useI18n();
  const [filters, setFilters] = useState(initialFilters);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<SelfPatchingResource | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const touchStart = useRef<number | null>(null);
  const wheelLocked = useRef(false);
  const filterTriggerRef = useRef<HTMLButtonElement>(null);

  const filtered = useMemo(() => filterResources(resources, filters), [resources, filters]);
  const current = filtered[index];

  const changeFilters = useCallback((nextFilters: FilterState) => {
    setFilters(nextFilters);
    setIndex(0);
  }, []);
  const closeFilters = useCallback(() => setFiltersOpen(false), []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.domain !== "all") params.set("domain", filters.domain);
    if (filters.language !== "all") params.set("language", filters.language);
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
    if (Math.abs(event.deltaY) < 22 || wheelLocked.current || selected || filtersOpen) return;
    if ((event.target as HTMLElement).closest("button, a, input, select, textarea")) return;
    wheelLocked.current = true;
    if (event.deltaY > 0) next();
    else previous();
    window.setTimeout(() => { wheelLocked.current = false; }, 380);
  };

  const onTouchStart = (event: React.TouchEvent) => {
    if (selected || filtersOpen) {
      touchStart.current = null;
      return;
    }
    touchStart.current = event.touches[0]?.clientY ?? null;
  };
  const onTouchEnd = (event: React.TouchEvent) => {
    if (selected || filtersOpen) {
      touchStart.current = null;
      return;
    }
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
    ? t("domain.cross")
    : current?.domains.map(labelDomain).join(" · ");
  const whyItMatters = current ? meaningfulWhyItMatters(current) : undefined;

  return (
    <main className="knowledge-shell" onWheel={onWheel} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <header className="knowledge-mobile-header">
        <Brand inverse />
        <LocaleSelector inverse compact />
        <button ref={filterTriggerRef} type="button" onClick={() => setFiltersOpen(true)} aria-label={t("kb.openFilters")}>{t("kb.filters")}</button>
      </header>

      <aside className="knowledge-rail">
        <Brand inverse />
        <nav aria-label={t("kb.nav")}>
          <Link className="active" href="/knowledge"><span aria-hidden="true">◉</span>{t("kb.discover")}</Link>
          <Link href="/knowledge/browse"><span aria-hidden="true">▦</span>{t("kb.browse")}</Link>
          <Link href="/"><span aria-hidden="true">ⓘ</span>{t("nav.about")}</Link>
        </nav>
        <LocaleSelector inverse compact />
        <a className="rail-github" href="https://github.com/Rendorf/SelfPatchingKB" target="_blank" rel="noreferrer">GitHub ↗</a>
      </aside>

      <section className="discover-stage">
        <div className="discover-heading">
          <div><p className="eyebrow">{t("kb.swipe")}</p><h1>{t("nav.knowledge")}</h1></div>
          <Link href="/knowledge/browse">{t("kb.browseAll")} <span aria-hidden="true">↗</span></Link>
        </div>
        <FilterControls resources={resources} value={filters} onChange={changeFilters} />

        {current ? (
          <div className="discover-card-wrap" aria-live="polite">
            <article className="discover-card" key={current.id}>
              <ResourceVisual resource={current} priority />
              <div className="discover-card-overlay">
                <div className="resource-card-topline">
                  <span>{labelType(current.type)}</span>
                  <span>{index + 1} / {filtered.length}</span>
                </div>
                <div className="discover-card-copy">
                  <p className="resource-domain">{domainText || t("domain.uncategorized")}</p>
                  <h2>{current.title}</h2>
                  {current.creators.length > 0 && <p className="resource-creator">{current.creators.join(", ")}</p>}
                  {current.tags.length > 0 && <div className="tag-row">{current.tags.slice(0, 4).map((tag) => <span key={tag}>{labelTag(tag)}</span>)}</div>}
                  {whyItMatters && <div className="card-why"><strong>{t("home.why")}</strong><p>{whyItMatters}</p></div>}
                  <div className="discover-actions">
                    <button className="button button-discover" type="button" onClick={() => { trackMetricaGoal("open_resource"); setSelected(current); }}>{t("kb.explore")} <span aria-hidden="true">→</span></button>
                    {current.sourceUrl && <a href={current.sourceUrl} target="_blank" rel="noreferrer" data-metrica-goal="external_source">{t("kb.source")}</a>}
                  </div>
                </div>
              </div>
            </article>
            <div className="discover-controls" aria-label={t("kb.resourceNav")}>
              <button type="button" onClick={previous} disabled={index === 0} aria-label={t("kb.previous")}>← <span>{t("kb.previous")}</span></button>
              <p><span aria-hidden="true">↑</span> {t("kb.swipeHint")}</p>
              <button type="button" onClick={next} disabled={index === filtered.length - 1} aria-label={t("kb.next")}><span>{t("kb.next")}</span> →</button>
            </div>
          </div>
        ) : (
          <div className="empty-state"><h2>{t("kb.none")}</h2><p>{t("kb.noneText")}</p><button type="button" onClick={() => changeFilters(emptyFilters)}>{t("kb.resetFilters")}</button></div>
        )}
      </section>

      {filtersOpen && (
        <FilterSheet
          resources={resources}
          value={filters}
          onChange={changeFilters}
          onReset={() => changeFilters(emptyFilters)}
          onClose={closeFilters}
          resultCount={filtered.length}
          titleId="filter-title"
          triggerRef={filterTriggerRef}
        />
      )}
      {selected && <ResourceDetail resource={selected} onClose={() => setSelected(null)} />}
    </main>
  );
}
