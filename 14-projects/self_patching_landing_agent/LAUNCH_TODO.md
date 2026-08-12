# Self-Patching Landing Page — Launch & Growth TODO

This checklist is separate from the MVP requirements. It covers what is needed to turn the current offline prototype into a trustworthy public landing page that attracts visitors and measures whether it helps them.

## Decisions to Make First

- [ ] Choose the production domain and public contact address.
- [ ] Confirm the primary conversion: **complete reflection → open white paper**.
- [ ] Confirm secondary conversions: direct white-paper access and meaningful resource opens.
- [ ] Decide whether the white paper remains email-gated, is immediately available, or offers an optional email follow-up. Make the promise and behavior match.
- [ ] Decide which countries and age groups the site will serve, especially whether students under 18 may submit personal data.
- [ ] Choose the analytics approach: GA4 with an appropriate consent setup, or a privacy-focused alternative with less data collection.
- [ ] Assign owners for content, technical operations, privacy requests, contact replies, and resource moderation.

Current recommendation: let visitors open the white paper directly and offer an
optional email follow-up separately. The mandatory gate is the largest remaining
friction point in the primary Reflection → white paper journey; retain it only if
lead capture is intentionally more important than readership.

## P0 — Must Complete Before Public Launch

### Production Hosting and Data

- [ ] Deploy on HTTPS with separate staging and production environments.
- [ ] Replace local-only Contact, resource-suggestion, and white-paper lead storage with secured server endpoints and a database.
- [ ] Keep assessment answers and Reflection Profile results in the browser; never attach them to names, emails, contact messages, or analytics identities.
- [ ] Commit and push the three presentation source files referenced by GitHub-backed cards; those URLs will not resolve remotely while the files remain untracked.
- [ ] Verify all 70 GitHub source-page links after the target files are published. The offline page itself no longer depends on `../../` resource paths.
- [ ] Do not expose the whole knowledge repository merely to make source links work; publish only intended public material.
- [ ] Add success, failure, retry, spam protection, rate limits, request-size limits, server-side validation, and moderation states.
- [ ] Define retention and deletion rules for every stored record.

### Analytics and Conversion Measurement

- [ ] Create the analytics property/site and production data stream. GA4 setup requires an Analytics account/property, a web data stream, and the site tag ([official GA4 setup](https://support.google.com/analytics/answer/9304153)).
- [ ] Add a consent-management approach before loading non-essential analytics where consent is required. Google Consent Mode requires a default state before measurement calls and an update after the visitor’s choice ([official Consent Mode guide](https://developers.google.com/tag-platform/security/guides/consent)).
- [ ] Never send assessment answers, scores, lowest topics, search text, names, emails, URLs entered in forms, messages, or contributor details to analytics.
- [ ] Use only controlled values such as CTA ID, page language, resource ID/type, and success/failure.
- [ ] Mark the real primary conversion as a key event only after the complete journey works in production.
- [ ] Test events in staging and verify production with Realtime/DebugView before using reports.

Recommended event vocabulary:

| Event | Trigger | Safe parameters |
|---|---|---|
| `primary_cta_click` | Hero reflection CTA | `cta_id`, `language` |
| `assessment_start` | First prompt opens | `language` |
| `assessment_complete` | Reflection Profile appears | `language` |
| `whitepaper_cta_click` | Hero/results white-paper CTA | `source`, `language` |
| `file_download` | Visitor opens/downloads PDF | `file_id`, `language` |
| `select_content` | Official resource is opened | `resource_id`, `resource_type` |
| `random_resource_pick` | Random picker selects a card | `resource_id`, `resource_type` |
| `generate_lead` | A real production lead/contact form succeeds | `form_id`, `language` |
| `resource_suggestion_success` | Proposal reaches the backend | `resource_type`, `pillar`, `language` |
| `language_change` | Interface language changes | `language` |

GA4 defines `generate_lead`, `search`, and `select_content` as recommended events; use prescribed events where they match rather than inventing duplicates ([official recommended-events reference](https://support.google.com/analytics/answer/9267735)).

### Privacy, Consent, and Trust

- [ ] Publish clear EN/AZ/RU privacy notices linked beside every form and in the footer.
- [ ] Explain purpose, legal basis, processors, retention, deletion/contact process, international transfers, and security expectations.
- [ ] Keep marketing consent separate, optional, specific, and unchecked. Download access must not silently subscribe a visitor.
- [ ] Record contributor-publication consent, timestamp, approved public fields, and moderation decision.
- [ ] Never publish a pending suggestion automatically; never expose a contributor email.
- [ ] Obtain appropriate legal review for the intended jurisdictions and for data submitted by students/minors.
- [ ] Let visitors revisit or withdraw analytics consent where applicable.
- [ ] Review every statement such as “private” so it precisely describes only the behavior that is actually private.

### SEO and Discoverability

- [ ] Add a production canonical URL and unique title/description that match the visitor promise.
- [ ] Add Open Graph/X metadata, a branded 1200×630 share image, and favicon/app icons.
- [ ] Add `robots.txt` and an XML sitemap using absolute canonical URLs. Google recommends placing the sitemap at the site root and submitting it through Search Console or referencing it from `robots.txt` ([official sitemap guide](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)).
- [ ] Register the domain with Google Search Console and Bing Webmaster Tools.
- [ ] Add appropriate Website/Article or CreativeWork structured data for the site and white paper; validate it before launch.
- [ ] Decide whether EN/AZ/RU should be indexed independently. For multilingual search, publish crawlable language URLs and correct `hreflang`; a client-side language switch on one URL is not enough for strong localized discovery.
- [ ] Write useful, original supporting pages that answer real visitor questions; avoid keyword stuffing. Google emphasizes helpful, well-organized, original, maintained content ([official SEO starter guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide)).

### Copy, Content, and Conversion

- [ ] Keep one clear hierarchy everywhere: **Reflection → White paper → Resources**.
- [ ] Ensure the first screen explains the outcome, effort, privacy, and non-diagnostic boundary before asking for a click.
- [ ] Continue the primary path from Reflection Profile directly to the white paper.
- [ ] Use one terminology system across nav, hero, assessment, and results: “reflection,” not a mix of “test,” “inventory,” and “quiz” in calls to action.
- [ ] Have EN/AZ/RU conversion copy reviewed by qualified native editors.
- [ ] Add visible author, version, publication date, last-reviewed date, citations/provenance, and AI disclosure where applicable.
- [ ] Add credible proof without fabricated testimonials: workshop context, transparent methodology, version history, or reviewed source notes.
- [ ] Define what “approved resource” means and show an honest inclusion-not-endorsement notice.
- [ ] Verify every external resource for relevance, rights, safety, HTTPS, availability, and correct language.

### Accessibility and Performance

- [ ] Complete WCAG 2.2 AA testing: keyboard, focus order, screen readers, contrast, errors, 200–400% zoom, 320px reflow, touch targets, reduced motion, and language changes ([W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/)).
- [ ] Test contributor disclosure by hover, focus, click/tap, outside click, and Escape.
- [ ] Test all dynamic announcements: progress, results, filters, random choice, and form outcomes.
- [ ] Audit the PDF for tags, reading order, headings, language, links, metadata, and alternative text.
- [ ] Establish budgets for LCP, INP, CLS, JavaScript, CSS, data, and image/PDF size.
- [ ] Target Core Web Vitals at the 75th percentile: LCP ≤2.5s, INP ≤200ms, CLS ≤0.1 ([official Web Vitals guidance](https://web.dev/articles/vitals)).
- [ ] Enable Brotli/Gzip, long-lived caching for versioned assets, sensible HTML caching, and compression/minification for the generated data bundle.
- [ ] Measure real-user performance after launch rather than relying only on lab scores.

### Security and Reliability

- [ ] Configure CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, and clickjacking protection.
- [ ] Add backups, restore tests, deployment rollback, secrets management, uptime monitoring, and privacy-safe error reporting.
- [ ] Add CI checks for locale parity, bundle freshness, JSON/schema validity, broken internal/external links, JS syntax, accessibility smoke tests, and browser end-to-end journeys.
- [ ] Add a real 404 page and failure states for every production service.
- [ ] Decide whether to verify and restore SportWiki as a direct external link; the current card safely opens its GitHub catalog record because the source URL was HTTP-only and could not be verified.

## P1 — First 30 Days After Launch

- [ ] Build a simple weekly funnel dashboard: landing view → reflection start → completion → white-paper action → PDF open.
- [ ] Review conversion by language and device class without collecting sensitive detail.
- [ ] Review where visitors stop; improve clarity before adding more features.
- [ ] Add privacy-safe uptime and JavaScript error alerts.
- [ ] Run scheduled external-link checks and monthly resource moderation.
- [ ] Test contact response times and define a support/moderation service level.
- [ ] Verify email sender identity, SPF, DKIM, DMARC, bounces, and retries if email delivery is introduced.
- [ ] Add a small moderation interface with duplicate checks, safe-link review, contributor-consent preview, and approval/rejection history.
- [ ] Review actual Core Web Vitals and Search Console coverage after enough field data is available.

## P2 — Growth and Experimentation

- [ ] Write one hypothesis at a time for CTA wording, section order, white-paper placement, or resource discovery.
- [ ] Define the success metric and minimum sample before starting an experiment.
- [ ] Never experiment with disclaimers, consent, assessment questions/scoring, or diagnostic boundaries without governance review.
- [ ] Add educator/student-specific pages only when the audience data supports them.
- [ ] Produce localized white papers when language demand justifies the work.
- [ ] Add an optional educational email sequence only with separate explicit consent and a clear unsubscribe path.
- [ ] Add a CMS/moderation workflow when manual JSON publishing becomes a bottleneck.
- [ ] Schedule quarterly content/evidence, accessibility, security, privacy, and resource-trust reviews.

## Launch Acceptance Checklist

- [ ] All three hero paths work in EN/AZ/RU on mobile and desktop.
- [ ] A full 30-prompt reflection ends with the correct white-paper-first CTA order.
- [ ] Every public form reaches a real backend and gives an honest success/failure message.
- [ ] No assessment answer or free-text personal field appears in analytics requests.
- [ ] All public resources and PDF links work from the deployed root.
- [ ] Consent, privacy links, keyboard navigation, screen-reader labels, and error handling pass manual review.
- [ ] Analytics events, canonical URL, social preview, sitemap, structured data, and Search Console are verified on production.
- [ ] A rollback path and operational owner are documented before announcing the launch.
