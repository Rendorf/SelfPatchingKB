"use client";

import { useEffect, useRef, type RefObject } from "react";
import { FilterControls, type FilterState } from "./FilterControls";
import type { SelfPatchingResource } from "@/lib/resources";
import { useI18n } from "@/lib/i18n";

type Props = {
  resources: SelfPatchingResource[];
  value: FilterState;
  onChange: (next: FilterState) => void;
  onReset: () => void;
  onClose: () => void;
  resultCount: number;
  titleId: string;
  triggerRef: RefObject<HTMLButtonElement | null>;
};

export function FilterSheet({ resources, value, onChange, onReset, onClose, resultCount, titleId, triggerRef }: Props) {
  const { t } = useI18n();
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const trigger = triggerRef.current;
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
        'button:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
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
      if (trigger?.isConnected) window.requestAnimationFrame(() => trigger.focus());
    };
  }, [onClose, triggerRef]);

  return (
    <div
      className="filter-sheet-backdrop"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
      onWheel={(event) => event.stopPropagation()}
      onTouchStart={(event) => event.stopPropagation()}
      onTouchEnd={(event) => event.stopPropagation()}
    >
      <section ref={panelRef} className="filter-sheet" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <header>
          <button ref={closeRef} type="button" onClick={onClose} aria-label={t("kb.closeFilters")}>×</button>
          <h2 id={titleId}>{t("kb.filters")}</h2>
          <button type="button" onClick={onReset}>{t("filter.reset")}</button>
        </header>
        <FilterControls resources={resources} value={value} onChange={onChange} variant="sheet" />
        <button className="button button-primary filter-apply" type="button" onClick={onClose}>{t("filter.show", { count: resultCount })}</button>
      </section>
    </div>
  );
}
