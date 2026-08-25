# Self-Patching website

The responsive public entry point for the Self-Patching framework and its open Knowledge Base. The app lives inside the canonical `SelfPatchingKB` repository and uses its Markdown resources directly.

## Run locally

Requirements: Node.js 22.13 or newer.

```bash
cd website
npm install
npm run dev
```

Open the local URL shown in the terminal (normally `http://localhost:3000`).

For a production check:

```bash
npm run build
npm test
```

## Routes

- `/` — landing page, framework overview, paper download, contribution form, author
- `/knowledge` — one-resource-at-a-time Discover experience
- `/knowledge/browse` — searchable and filterable resource grid
- `/privacy` — contribution-form data handling, providers, and tracking disclosure
- `/important-note` — non-therapeutic scope and Knowledge Base advice caveat

## Knowledge Base data mapping

`npm run data:generate` runs `scripts/generate-resources.mjs`. The script reads every canonical Markdown record under `../01-resources/artifacts`, parses its YAML frontmatter, and writes a reproducible frontend index to `app/data/resources.generated.json`.

The adapter maps repository resource types into the frontend contract (for example, `app` → `tool`, `website` → `article`, and unsupported types → `other`). The three awareness-domain values map directly. `cross-domain` remains explicit rather than being guessed into multiple domains. Tags are always derived from the source records.

The website constructs GitHub links from each canonical file path. It uses `url`, then `isbn_url`, then `amazon_url` as the external source where available. Missing creators, external links, images, and optional text are omitted gracefully. No summaries, claims, classifications, possible patches, or reflection prompts are invented.

The repository currently contains 79 valid resource records. The public Knowledge Base is a presentation-ready subset derived at runtime; it does not rewrite, promote, or remove canonical records. A resource is public only when it:

- is not marked `needs-review`;
- has a non-empty title, a recognized source type, at least one awareness domain, and at least one tag;
- has a valid external HTTP(S) source URL;
- has creator metadata when its source type is book, music, or poetry; and
- has non-placeholder external artwork when its source type is app, book, film, music, or video.

With the current inventory, 42 records pass every gate and 37 remain repository-only. The generic seed rationale is omitted from visitor-facing pages instead of being presented as editorial guidance. English creator names are normalized only through explicit mappings in the generator; Russian and other localized records retain their canonical names, and unknown names are never transliterated or guessed.

The visitor-facing detail view intentionally shows only the title, creator, type/language, domain, tags, any meaningful curated rationale, and source actions. Repository workflow fields such as status, evidence level, and source notes remain in generated data but are not shown as public editorial content.

## Paper

The repository does not currently contain a PDF. The website therefore downloads the supplied `Self_Patching_Approach_v2.docx` and labels its format honestly. Add an approved PDF to `public/downloads` and update the links when one becomes canonical.

## Contribution delivery

The contribution form posts to `/api/contributions`, which validates the minimal payload and hands it to the delivery adapter in `lib/contributions.ts`. Submissions are delivered rather than stored in an application database; the website does not create accounts or send message content to analytics. In production, the Cloudflare Worker processes the request and Resend delivers the email. Cloudflare, Resend, and the receiving email provider may retain operational logs under their own policies. See `/privacy` for the visitor-facing disclosure.

## Optional analytics

Yandex Metrica counter `111942690` is integrated behind an explicit Accept/Reject control. The tag and its Webvisor, click-map, link, bounce, page-view, and generic goal tracking remain unloaded until the visitor accepts. Rejection does not limit the site. Visitors can reopen Analytics preferences from the footer; revocation removes accessible first-party Yandex analytics state on a best-effort basis, reloads the page, and prevents future tag loads.

The integration never sends contribution values, search terms, resource titles, resource IDs, or contact information as goal parameters. Contribution inputs are wrapped with Yandex's `ym-hide-content`, `ym-disable-keys`, and `ym-disable-submit` exclusions, and Knowledge Base search input has key recording disabled. No pre-consent `noscript` tracking pixel is rendered. Advanced Matching and Yandex Direct audiences are not enabled.

`NEXT_PUBLIC_YANDEX_METRICA_ID` can override the production counter with another numeric ID. Set it to an empty value to disable the analytics controller and consent UI for that build. Goals used by the application must be created with the same identifiers in the Yandex Metrica dashboard: `explore_knowledge`, `download_paper`, `open_github`, `start_contribution`, `submit_contribution`, `open_resource`, `external_source`, `change_filter`, `change_language`, `scroll_50`, and `scroll_90`.

For production, copy `.env.example` to `.env.local` and configure:

```bash
CONTRIBUTION_PROVIDER=resend
RESEND_API_KEY=re_your_api_key
CONTRIBUTION_FROM_EMAIL=Self-Patching <contributions@your-verified-domain.example>
CONTRIBUTION_TO_EMAIL=you@example.com
NEXT_PUBLIC_CONTRIBUTION_EMAIL=you@example.com
```

`CONTRIBUTION_TO_EMAIL` may contain comma-separated recipients. `NEXT_PUBLIC_CONTRIBUTION_EMAIL` is optional and exposes that address as a mail fallback only after delivery fails. Resend requires `CONTRIBUTION_FROM_EMAIL` to use a verified domain.

When `npm run dev` is used without `CONTRIBUTION_PROVIDER`, the adapter writes submissions to the local server console and returns a genuine local success response. This is explicit development behavior: it is not durable storage and must not be selected for production. A production deployment with missing or incomplete delivery configuration returns an error and never displays a false success state.

## Deployment

The production target is Cloudflare Workers through the OpenNext Cloudflare adapter and native Workers Builds Git integration. The complete dashboard configuration, environment inventory, preview workflow, custom-domain steps, and troubleshooting guide are in [CLOUDFLARE_DEPLOYMENT.md](./CLOUDFLARE_DEPLOYMENT.md).

For a local Workers-runtime preview:

```bash
npm run preview
```

For hosted social metadata, set `NEXT_PUBLIC_SITE_URL` to the production origin at build time.

## Assumptions and limitations

- Remote cover URLs remain owned by their metadata sources and fall back to local artwork if loading fails.
- The discover order is deterministic: English-language records first, then title order. There is no engagement ranking.
- Saving, authentication, recommendations, personalization, and advertising-audience activation are deliberately outside v1. Optional consent-gated aggregate analytics are enabled as described above.
- Self-Patching is a non-therapeutic developmental framework and does not replace psychological, psychiatric, medical, or other clinical services. Knowledge Base entries are exploratory resources, not individualized advice.
- The paper is available as DOCX only; the site does not fabricate a PDF.
