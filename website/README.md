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

## Knowledge Base data mapping

`npm run data:generate` runs `scripts/generate-resources.mjs`. The script reads every canonical Markdown record under `../01-resources/artifacts`, parses its YAML frontmatter, and writes a reproducible frontend index to `app/data/resources.generated.json`.

The adapter maps repository resource types into the frontend contract (for example, `app` → `tool`, `website` → `article`, and unsupported types → `other`). The three awareness-domain values map directly. `cross-domain` remains explicit rather than being guessed into multiple domains. Tags are always derived from the source records.

The website constructs GitHub links from each canonical file path. It uses `url`, then `isbn_url`, then `amazon_url` as the external source where available. Missing creators, external links, images, and optional text are omitted gracefully. No summaries, claims, classifications, possible patches, or reflection prompts are invented.

The repository currently contains 79 valid resource records. Most have intentionally cautious seed text rather than curated editorial descriptions, so detail screens retain their provenance and review status.

## Paper

The repository does not currently contain a PDF. The website therefore downloads the supplied `Self_Patching_Approach_v2.docx` and labels its format honestly. Add an approved PDF to `public/downloads` and update the links when one becomes canonical.

## Contribution delivery

The contribution form posts to `/api/contributions`, which validates the minimal payload and hands it to the delivery adapter in `lib/contributions.ts`. Submissions are delivered rather than stored; the website does not create profiles or add analytics around message content.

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
- Saving, authentication, analytics, recommendations, and personalization are deliberately outside v1.
- The paper is available as DOCX only; the site does not fabricate a PDF.
