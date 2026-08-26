"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  clearMetricaClientState,
  getMetricaCounterId,
  isMetricaGoal,
  METRICA_CONSENT_EVENT,
  METRICA_PREFERENCES_EVENT,
  type MetricaConsent,
  readMetricaConsent,
  sanitizedPageUrl,
  shouldLoadMetrica,
  trackMetricaGoal,
  writeMetricaConsent,
} from "@/lib/yandex-metrica";
import { useI18n } from "@/lib/i18n";

const scriptId = "yandex-metrica-tag";

function subscribeToConsent(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(METRICA_CONSENT_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(METRICA_CONSENT_EVENT, onStoreChange);
  };
}

function getServerConsent(): MetricaConsent {
  return "undecided";
}

function initializeMetrica(counterId: number) {
  if (!window.ym) {
    const queuedMetrica = (...args: unknown[]) => {
      queuedMetrica.a = queuedMetrica.a || [];
      queuedMetrica.a.push(args);
    };
    queuedMetrica.a = [] as unknown[][];
    queuedMetrica.l = Date.now();
    window.ym = queuedMetrica;
  }

  window.dataLayer = window.dataLayer || [];
  window.ym(counterId, "init", {
    ssr: true,
    webvisor: true,
    clickmap: true,
    ecommerce: "dataLayer",
    referrer: document.referrer,
    url: sanitizedPageUrl(window.location.origin, window.location.pathname),
    accurateTrackBounce: true,
    trackLinks: true,
    sendTitle: false,
  });

  if (!document.getElementById(scriptId)) {
    const script = document.createElement("script");
    script.id = scriptId;
    script.async = true;
    script.src = `https://mc.yandex.ru/metrika/tag.js?id=${counterId}`;
    document.head.appendChild(script);
  }
}

export function AnalyticsPreferencesButton() {
  const { t } = useI18n();
  if (!getMetricaCounterId()) return null;
  return (
    <button
      className="footer-preferences"
      type="button"
      onClick={() => window.dispatchEvent(new Event(METRICA_PREFERENCES_EVENT))}
    >
      {t("footer.analytics")}
    </button>
  );
}

export function YandexMetrica() {
  const { t } = useI18n();
  const pathname = usePathname();
  const counterId = getMetricaCounterId();
  const consent = useSyncExternalStore(subscribeToConsent, readMetricaConsent, getServerConsent);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const initialized = useRef(false);
  const previousPath = useRef(pathname);
  const scrollGoals = useRef(new Set<string>());

  useEffect(() => {
    const openPreferences = () => setPreferencesOpen(true);
    window.addEventListener(METRICA_PREFERENCES_EVENT, openPreferences);
    return () => window.removeEventListener(METRICA_PREFERENCES_EVENT, openPreferences);
  }, []);

  useEffect(() => {
    if (counterId === null || !shouldLoadMetrica(counterId, consent) || initialized.current) return;
    initializeMetrica(counterId);
    initialized.current = true;
  }, [consent, counterId]);

  useEffect(() => {
    if (!initialized.current || consent !== "granted" || !counterId || previousPath.current === pathname) return;
    previousPath.current = pathname;
    scrollGoals.current.clear();
    window.ym?.(counterId, "hit", sanitizedPageUrl(window.location.origin, pathname));
  }, [consent, counterId, pathname]);

  useEffect(() => {
    if (consent !== "granted") return;
    const handleClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const goal = event.target.closest<HTMLElement>("[data-metrica-goal]")?.dataset.metricaGoal;
      if (goal && isMetricaGoal(goal)) trackMetricaGoal(goal);
    };
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [consent]);

  useEffect(() => {
    if (consent !== "granted") return;
    const handleScroll = () => {
      const available = document.documentElement.scrollHeight - window.innerHeight;
      if (available <= 0) return;
      const progress = window.scrollY / available;
      for (const [threshold, goal] of [[0.5, "scroll_50"], [0.9, "scroll_90"]] as const) {
        const key = `${pathname}:${goal}`;
        if (progress >= threshold && !scrollGoals.current.has(key)) {
          scrollGoals.current.add(key);
          trackMetricaGoal(goal);
        }
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [consent, pathname]);

  if (!counterId) return null;
  const showPanel = consent === "undecided" || preferencesOpen;
  if (!showPanel) return null;

  const accept = () => {
    writeMetricaConsent("granted");
    setPreferencesOpen(false);
  };
  const reject = () => {
    const wasGranted = consent === "granted" || initialized.current;
    if (wasGranted) clearMetricaClientState();
    writeMetricaConsent("denied");
    setPreferencesOpen(false);
    if (wasGranted) window.location.reload();
  };

  return (
    <aside className="analytics-consent" role="dialog" aria-modal="false" aria-labelledby="analytics-consent-title">
      <div>
        <strong id="analytics-consent-title">{t("analytics.title")}</strong>
        <p>
          {t("analytics.text")} <Link href="/privacy">{t("analytics.privacy")}</Link>
        </p>
        {preferencesOpen && consent !== "undecided" && <p className="analytics-current">{t("analytics.current", { choice: consent === "granted" ? t("analytics.accepted") : t("analytics.rejected") })}</p>}
      </div>
      <div className="analytics-actions">
        <button className="button button-primary" type="button" onClick={accept}>{t("analytics.accept")}</button>
        <button className="button button-secondary" type="button" onClick={reject}>{t("analytics.reject")}</button>
        {preferencesOpen && consent !== "undecided" && (
          <button className="analytics-close" type="button" onClick={() => setPreferencesOpen(false)}>{t("analytics.keep")}</button>
        )}
      </div>
    </aside>
  );
}
