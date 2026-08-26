import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
import test from "node:test";
import { filterResources } from "../lib/resource-filters.ts";
import { resolveLocale, supportedLocales } from "../lib/locale.ts";
import {
  isMetricaGoal,
  parseMetricaConsent,
  parseMetricaCounterId,
  readMetricaConsent,
  sanitizedPageUrl,
  shouldLoadMetrica,
  writeMetricaConsent,
} from "../lib/yandex-metrica.ts";

const port = 4399;
const origin = `http://127.0.0.1:${port}`;
let server;

test.before(async () => {
  const nextBin = fileURLToPath(new URL("../node_modules/next/dist/bin/next", import.meta.url));
  server = spawn(process.execPath, [nextBin, "start", "-p", String(port)], {
    cwd: fileURLToPath(new URL("..", import.meta.url)),
    env: { ...process.env, NODE_ENV: "production", NEXT_TELEMETRY_DISABLED: "1" },
    stdio: ["ignore", "pipe", "pipe"],
  });

  let startupError = "";
  server.stderr.on("data", (chunk) => { startupError += chunk.toString(); });

  for (let attempt = 0; attempt < 80; attempt += 1) {
    if (server.exitCode !== null) {
      throw new Error(`Next.js test server exited during startup.\n${startupError}`);
    }
    try {
      const response = await fetch(origin);
      if (response.ok) return;
    } catch {
      // The server is still starting.
    }
    await delay(250);
  }

  throw new Error(`Timed out waiting for the Next.js test server.\n${startupError}`);
});

test.after(() => {
  server?.kill("SIGTERM");
});

async function render(pathname = "/") {
  return fetch(`${origin}${pathname}`, { headers: { accept: "text/html" } });
}

test("server-renders the Self-Patching landing page", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  const html = await response.text();
  assert.match(html, /<title>Self-Patching/);
  assert.match(html, /An Approach to Awareness and Development/);
  assert.match(html, /Explore Knowledge Base/);
  assert.match(html, /Observe/);
  assert.match(html, /Contribute to Self-Patching/);
  assert.match(html, /Vusal Khalilov/);
  const localeOptionPositions = ["en", "az", "ru", "uz", "kk"].map((locale) =>
    html.indexOf(`<option value="${locale}"`),
  );
  assert.ok(localeOptionPositions.every((position) => position >= 0));
  assert.deepEqual([...localeOptionPositions].sort((left, right) => left - right), localeOptionPositions);
  assert.match(html, /Azərbaycanca/);
  assert.match(html, /href="\/#contribute"/);
  assert.match(html, /A patch is a small adjustment you test in response to something you have noticed/);
  assert.match(html, /Notice a gap\. Choose a small patch\. Test it in life\. Review what happens\./);
  assert.match(html, /\/ <!-- -->53/);
  assert.match(html, /href="\/privacy"/);
  assert.match(html, /href="\/important-note"/);
  assert.match(html, /Analytics preferences/);
  assert.doesNotMatch(html, /mc\.yandex\.ru|metrika\/tag\.js|\/watch\/111942690|<noscript/i);
  assert.doesNotMatch(html, /This record preserves a recommendation for later review/);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton/);
});

test("contribution endpoint rejects an incomplete submission", async () => {
  const response = await fetch(`${origin}/api/contributions`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ type: "feedback", message: "" }),
  });

  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), {
    ok: false,
    message: "Please add a little more detail to your message.",
  });
});

test("production submission fails honestly when delivery is not configured", async () => {
  const response = await fetch(`${origin}/api/contributions`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      type: "feedback",
      message: "A complete submission that reaches the delivery adapter.",
    }),
  });

  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), {
    ok: false,
    message: "Your contribution could not be sent right now. Please try again or use the email option below.",
  });
});

test("server-renders both Knowledge Base modes", async () => {
  const [discover, browse] = await Promise.all([render("/knowledge"), render("/knowledge/browse")]);
  assert.equal(discover.status, 200);
  assert.equal(browse.status, 200);
  const [discoverHtml, browseHtml] = await Promise.all([discover.text(), browse.text()]);
  assert.match(discoverHtml, /Swipe up or use arrow keys/);
  assert.match(discoverHtml, /Swipe to discover\. Pause to reflect\./);
  assert.match(browseHtml, /Search titles, creators, or tags/);
  assert.match(browseHtml, /53<!-- --> <!-- -->resources/);
  assert.match(browseHtml, /The Knowledge Base is a curated collection of possible entry points for exploration/);
  assert.match(browseHtml, /Inclusion does not mean that every claim, method, or perspective within a resource is endorsed by Self-Patching/);
  for (const html of [discoverHtml, browseHtml]) {
    assert.match(html, /All languages/);
    assert.match(html, /English/);
    assert.match(html, /Russian/);
    assert.match(html, /Multilingual/);
    assert.match(html, /Turkish/);
    assert.match(html, /Uzbek/);
    assert.match(html, /Kazakh/);
    const visibleMarkup = html.split("</main>", 1)[0];
    assert.doesNotMatch(visibleMarkup, /This record preserves a recommendation for later review/);
  }
});

test("Discover initializes and composes language filters from the URL", async () => {
  const response = await render("/knowledge?language=ru&domain=intellectual&type=book&tag=productivity");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<option value="ru" selected="">Russian<\/option>/);
  assert.match(html, /<option value="intellectual" selected="">Intellectual Awareness<\/option>/);
  assert.match(html, /<option value="book" selected="">Book<\/option>/);
  assert.match(html, /<option value="productivity" selected="">Productivity<\/option>/);
  assert.match(html, /7 навыков высокоэффективных людей/);
  assert.match(html, /1<!-- --> \/ <!-- -->2/);
});

test("renders the privacy and non-therapeutic disclosures", async () => {
  const [privacy, note] = await Promise.all([render("/privacy"), render("/important-note")]);
  assert.equal(privacy.status, 200);
  assert.equal(note.status, 200);
  const [privacyHtml, noteHtml] = await Promise.all([privacy.text(), note.text()]);
  assert.match(privacyHtml, /Cloudflare Worker/);
  assert.match(privacyHtml, /through Resend/);
  assert.match(privacyHtml, /does not write contribution submissions to an application database/);
  assert.match(privacyHtml, /does not load until you select/);
  assert.match(privacyHtml, /Contribution fields are masked from Session Replay/);
  assert.match(privacyHtml, /does not enable Advanced Matching/);
  assert.match(privacyHtml, /Analytics preferences/);
  assert.match(noteHtml, /non-therapeutic developmental framework/);
  assert.match(noteHtml, /not intended to replace psychological, psychiatric, medical, or other clinical services/);
  assert.match(noteHtml, /not individualized medical or psychological advice/);
});

test("Yandex Metrica helpers enforce configuration, consent, and sanitized events", () => {
  assert.equal(parseMetricaCounterId(undefined), null);
  assert.equal(parseMetricaCounterId(""), null);
  assert.equal(parseMetricaCounterId("not-a-counter"), null);
  assert.equal(parseMetricaCounterId("111942690"), 111942690);
  assert.equal(parseMetricaConsent(null), "undecided");
  assert.equal(parseMetricaConsent("unexpected"), "undecided");
  assert.equal(parseMetricaConsent("granted"), "granted");
  assert.equal(parseMetricaConsent("denied"), "denied");
  assert.equal(shouldLoadMetrica(null, "granted"), false);
  assert.equal(shouldLoadMetrica(111942690, "undecided"), false);
  assert.equal(shouldLoadMetrica(111942690, "denied"), false);
  assert.equal(shouldLoadMetrica(111942690, "granted"), true);
  assert.equal(sanitizedPageUrl("https://selfpatching.com", "/knowledge"), "https://selfpatching.com/knowledge");
  assert.equal(sanitizedPageUrl("https://selfpatching.com", "https://unsafe.example"), "https://selfpatching.com/");
  assert.equal(isMetricaGoal("submit_contribution"), true);
  assert.equal(isMetricaGoal("resource.book.private-title"), false);
  const unavailableStorage = {
    getItem() { throw new Error("storage unavailable"); },
    setItem() { throw new Error("storage unavailable"); },
  };
  writeMetricaConsent("granted", unavailableStorage);
  assert.equal(readMetricaConsent(unavailableStorage), "granted");
  writeMetricaConsent("denied", unavailableStorage);
  assert.equal(readMetricaConsent(unavailableStorage), "denied");
});

test("analytics source gates loading and excludes sensitive input", async () => {
  const [controller, contribution, browse] = await Promise.all([
    readFile(new URL("../app/components/YandexMetrica.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/components/ContributionExperience.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/knowledge/browse/BrowseClient.tsx", import.meta.url), "utf8"),
  ]);

  assert.match(controller, /shouldLoadMetrica\(counterId, consent\)/);
  assert.match(controller, /consent !== "granted"/);
  assert.match(controller, /webvisor: true/);
  assert.match(controller, /clickmap: true/);
  assert.match(controller, /accurateTrackBounce: true/);
  assert.match(controller, /trackLinks: true/);
  assert.match(controller, /sendTitle: false/);
  assert.match(controller, /sanitizedPageUrl/);
  assert.match(controller, /clearMetricaClientState/);
  assert.doesNotMatch(controller, /<noscript|\/watch\/111942690/);
  assert.match(contribution, /ym-hide-content ym-disable-submit/);
  assert.ok((contribution.match(/ym-disable-keys/g) ?? []).length >= 7);
  assert.match(browse, /className="ym-disable-keys" type="search"/);
});

test("an unknown language filter has a recoverable empty state", async () => {
  const response = await render("/knowledge?language=unknown");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /No resources match these filters/);
  assert.match(html, /Reset filters/);
});

test("language filtering is exact and handles missing metadata", () => {
  const fixtures = [
    { id: "en", language: "en", domains: ["existential"], crossDomain: false, type: "book", tags: ["meaning"] },
    { id: "ru", language: "ru", domains: ["existential"], crossDomain: false, type: "book", tags: ["meaning"] },
    { id: "missing", domains: ["physical"], crossDomain: false, type: "practice", tags: ["movement"] },
  ];
  const defaults = { domain: "all", language: "all", type: "all", tag: "all" };

  assert.deepEqual(filterResources(fixtures, { ...defaults, language: "en" }).map(({ id }) => id), ["en"]);
  assert.deepEqual(filterResources(fixtures, { ...defaults, language: "unspecified" }).map(({ id }) => id), ["missing"]);
  assert.deepEqual(filterResources(fixtures, {
    domain: "existential",
    language: "ru",
    type: "book",
    tag: "meaning",
  }).map(({ id }) => id), ["ru"]);
  assert.deepEqual(filterResources(fixtures, { ...defaults, language: "unknown" }), []);
});

test("interface locale resolution supports persistence, browser fallback, and safe defaults", () => {
  assert.deepEqual(supportedLocales, ["en", "az", "ru", "uz", "kk"]);
  assert.equal(resolveLocale("az", ["ru-RU"]), "az");
  assert.equal(resolveLocale(null, ["az-Latn-AZ", "en-US"]), "az");
  assert.equal(resolveLocale("kk", ["en-US"]), "kk");
  assert.equal(resolveLocale(null, ["uz-UZ", "en-US"]), "uz");
  assert.equal(resolveLocale("stale", ["ru-RU"]), "ru");
  assert.equal(resolveLocale("unknown", ["fr-FR"]), "en");
});

test("localized interface source covers every selectable language and persists the choice", async () => {
  const source = await readFile(new URL("../lib/i18n.tsx", import.meta.url), "utf8");
  for (const locale of ["en", "az", "ru", "uz", "kk"]) {
    assert.match(source, new RegExp(`const ${locale}(?:: (?:Dictionary|Record<MessageKey, string>))? = \\{`));
  }
  assert.match(source, /const az: Record<MessageKey, string> = \{/);
  assert.match(source, /selfpatching_ui_locale_v1/);
  assert.match(source, /localStorage\.setItem/);
  assert.match(source, /document\.documentElement\.lang = next/);
  assert.match(source, /window\.dispatchEvent\(new Event\(CHANGE_EVENT\)\)/);
});

test("generated data reflects the canonical repository", async () => {
  const raw = await readFile(new URL("../app/data/resources.generated.json", import.meta.url), "utf8");
  const resources = JSON.parse(raw);
  assert.equal(resources.length, 90);
  assert.ok(resources.every((resource) => resource.id && resource.title && resource.type));
  assert.ok(resources.every((resource) => resource.githubUrl.includes("Rendorf/SelfPatchingKB")));
  assert.ok(resources.some((resource) => resource.tags.includes("meaning")));
  assert.deepEqual(
    resources.find((resource) => resource.id === "resource.book.mans-search-for-meaning-en")?.creators,
    ["Viktor E. Frankl"],
  );
  assert.deepEqual(
    resources.find((resource) => resource.id === "resource.book.lifespan-en")?.creators,
    ["David A. Sinclair", "Matthew D. LaPlante"],
  );
  assert.equal(resources.find((resource) => resource.id === "resource.book.atomic-habits-uz")?.language, "uz");
  assert.equal(resources.find((resource) => resource.id === "resource.book.sapiens-kk")?.language, "kk");
  assert.equal(resources.find((resource) => resource.id === "resource.book.atomic-habits-uz")?.sourceUrl, "https://asaxiy.uz/product/zheims-klir-atom-odatlar");
  assert.deepEqual(
    resources.find((resource) => resource.id === "resource.book.mans-search-for-meaning-ru")?.creators,
    ["Виктор Франкл"],
  );
  const cyrillic = /[А-Яа-яЁё]/;
  assert.ok(resources.filter((resource) => resource.language === "en").every((resource) =>
    resource.creators.every((creator) => !cyrillic.test(creator)),
  ));
  assert.ok(resources.filter((resource) => resource.language === "ru").some((resource) =>
    resource.creators.some((creator) => cyrillic.test(creator)),
  ));
});

test("modal and gesture source keeps overlays isolated and keyboard-accessible", async () => {
  const [discoverSource, detailSource, filterSource] = await Promise.all([
    readFile(new URL("../app/knowledge/KnowledgeExplorer.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/components/ResourceDetail.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/components/FilterSheet.tsx", import.meta.url), "utf8"),
  ]);

  assert.match(discoverSource, /selected \|\| filtersOpen/);
  assert.match(discoverSource, /t\("kb\.swipe"\)/);
  assert.doesNotMatch(discoverSource, /Reels mechanics/);
  for (const source of [detailSource, filterSource]) {
    assert.match(source, /event\.key === "Escape"/);
    assert.match(source, /event\.key !== "Tab"/);
    assert.match(source, /document\.body\.style\.overflow = "hidden"/);
    assert.match(source, /event\.stopPropagation\(\)/);
    assert.match(source, /requestAnimationFrame/);
  }
  for (const label of ["Repository type", "Evidence", "Source note", "Why it is here"]) {
    assert.doesNotMatch(detailSource, new RegExp(label));
  }
  assert.match(detailSource, /t\("detail\.note"\)/);
});
