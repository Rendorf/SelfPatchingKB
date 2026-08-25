export const YANDEX_METRICA_ID = "111942690";
export const METRICA_CONSENT_KEY = "selfpatching_analytics_consent_v1";
export const METRICA_PREFERENCES_EVENT = "selfpatching:analytics-preferences";
export const METRICA_CONSENT_EVENT = "selfpatching:analytics-consent-change";

export type MetricaConsent = "granted" | "denied" | "undecided";
let inMemoryConsent: MetricaConsent = "undecided";

export const metricaGoals = [
  "explore_knowledge",
  "download_paper",
  "open_github",
  "start_contribution",
  "submit_contribution",
  "open_resource",
  "external_source",
  "change_filter",
  "change_language",
  "scroll_50",
  "scroll_90",
] as const;

export type MetricaGoal = (typeof metricaGoals)[number];

type YandexMetrica = {
  (...args: unknown[]): void;
  a?: unknown[][];
  l?: number;
};

declare global {
  interface Window {
    ym?: YandexMetrica;
    dataLayer?: unknown[];
  }
}

export function parseMetricaCounterId(value: string | null | undefined): number | null {
  if (!value || !/^\d+$/.test(value)) return null;
  const counterId = Number(value);
  return Number.isSafeInteger(counterId) && counterId > 0 ? counterId : null;
}

export function getMetricaCounterId(): number | null {
  const configured = process.env.NEXT_PUBLIC_YANDEX_METRICA_ID;
  return parseMetricaCounterId(configured === undefined ? YANDEX_METRICA_ID : configured);
}

export function parseMetricaConsent(value: string | null | undefined): MetricaConsent {
  return value === "granted" || value === "denied" ? value : "undecided";
}

export function readMetricaConsent(storage?: Pick<Storage, "getItem">): MetricaConsent {
  try {
    const source = storage ?? window.localStorage;
    const stored = parseMetricaConsent(source.getItem(METRICA_CONSENT_KEY));
    return stored === "undecided" ? inMemoryConsent : stored;
  } catch {
    return inMemoryConsent;
  }
}

export function writeMetricaConsent(
  consent: Exclude<MetricaConsent, "undecided">,
  storage?: Pick<Storage, "setItem">,
) {
  inMemoryConsent = consent;
  try {
    (storage ?? window.localStorage).setItem(METRICA_CONSENT_KEY, consent);
  } catch {
    // A storage failure must not prevent the visitor from using the website.
  }
  if (typeof window !== "undefined") window.dispatchEvent(new Event(METRICA_CONSENT_EVENT));
}

export function clearMetricaClientState() {
  if (typeof window === "undefined") return;
  try {
    const cookieNames = document.cookie
      .split(";")
      .map((cookie) => cookie.split("=", 1)[0]?.trim())
      .filter((name): name is string => Boolean(name?.startsWith("_ym")));
    for (const name of cookieNames) {
      document.cookie = `${name}=; Max-Age=0; path=/; SameSite=Lax`;
      document.cookie = `${name}=; Max-Age=0; path=/; domain=${window.location.hostname}; SameSite=Lax`;
    }
  } catch {
    // Some browser privacy modes make cookie access unavailable.
  }
  for (const storageName of ["localStorage", "sessionStorage"] as const) {
    try {
      const storage = window[storageName];
      for (let index = storage.length - 1; index >= 0; index -= 1) {
        const key = storage.key(index);
        if (key?.startsWith("_ym")) storage.removeItem(key);
      }
    } catch {
      // Best-effort cleanup; the denied choice still prevents future tag loads.
    }
  }
}

export function shouldLoadMetrica(counterId: number | null, consent: MetricaConsent) {
  return counterId !== null && consent === "granted";
}

export function sanitizedPageUrl(origin: string, pathname: string) {
  const safePath = pathname.startsWith("/") ? pathname : "/";
  return `${origin}${safePath}`;
}

export function isMetricaGoal(value: string): value is MetricaGoal {
  return (metricaGoals as readonly string[]).includes(value);
}

export function trackMetricaGoal(goal: MetricaGoal) {
  if (typeof window === "undefined") return;
  const counterId = getMetricaCounterId();
  if (!shouldLoadMetrica(counterId, readMetricaConsent()) || !window.ym) return;
  window.ym(counterId, "reachGoal", goal);
}
