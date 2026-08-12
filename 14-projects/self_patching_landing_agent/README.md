# Self-Patching Landing Page

This is a static, local-first MVP for the Self-Patching Approach. The original Self-Patching work in the repository remains the source of truth for the framework, Inventory, terminology, and disclaimers.

The current landing focus is intentionally minimal: people can read the paper, browse curated resources, and only then open the optional reflection flow. The reflection section is kept available, but it is not the default first action.

## Open It Locally

Double-click `index.html`, or choose **Open With** and select a current browser. The landing page does not need a web server, package installation, build step, account, or internet connection for its core experience.

Keep the folder together and open the same `index.html` path each time. Navigation uses URL fragments such as `#test`, `#resources`, and `#contact`, so browser back/forward and bookmarked sections work when the page is opened as a local file.

Resource-card links open the corresponding public resource or repository source page and need an internet connection. The white paper itself remains bundled and opens directly from disk.

## Content Sources

Editable structured content lives in:

```text
data/
  framework.json
  assessment.json
  recommendation-map.json
  resources.json

locales/
  en.json
  az.json
  ru.json
```

The browser intentionally does not fetch these JSON files. Browsers commonly restrict local-file requests, so the site loads the checked-in classic-script bundle at `assets/data.generated.js` instead. This keeps direct `file://` testing reliable while the JSON and locale files remain the maintainable source of truth.

After changing a JSON or locale file, regenerate the browser bundle from this directory:

```sh
node scripts/build-static-data.mjs
```

The generator validates the 30-question Inventory, domain counts, recommendation coverage, locale parity, resource metadata, type-group coverage, and GitHub/external resource URLs before writing. Do not edit `assets/data.generated.js` directly.

To validate the sources and confirm that the checked-in bundle is current without writing files, run:

```sh
node scripts/build-static-data.mjs --check
node scripts/validate-offline.mjs
```

Node is only needed by maintainers when source content changes. It is not needed to open or use the landing page.

## Local Test Data

For this offline MVP, proposed resources, contact messages, and white-paper email records are stored only in the browser's local storage. They remain on the current device and browser profile; they are not sent anywhere. Moving the project, changing the `index.html` file path, clearing browser data, using private browsing, or choosing another browser can make those records unavailable. Some browsers may also disable local storage for `file://` pages; in that case the page remains usable but records last only for the open session.

Resource proposals are saved separately with `status: "pending"` and never appear automatically in the official library. Contact messages use a third isolated store and are explicitly marked `delivery: "local-only"` and `sent: false`. Test answers are not persisted or attached to either contact or email records. Use test data rather than real personal information while evaluating the static version.

The resource library combines search, pillar, and format filters. **Pick one for me** chooses from the currently matching official cards, highlights and focuses the result, and never opens the link automatically. Repository-backed cards use clearly labeled **Open on GitHub** links instead of local-file links.

Three presentation-source cards already use their intended GitHub URLs, but those URLs will begin resolving only after the currently untracked presentation files are committed and pushed. This does not affect opening or testing the landing page itself from disk.

Resource contributors may opt in to request public credit. The pending record stores that request and consent timestamp, but it is not public. Credit appears only after a reviewer adds an explicit `contributor.approved: true` block to the canonical resource record. Contributor names and notes are rendered as plain text, public links are revalidated, and private email/review notes are never displayed.

## White Paper

The downloadable file belongs at:

```text
assets/downloads/Self-Patching-White-Paper-v1.1.pdf
```

After a valid email submission, the page exposes a local link to that PDF. A browser may download it or open it in a tab; if it opens, use the browser's **Save As** or download control.

## Before Public Launch

Local storage is a testing convenience, not a production lead, contact, or submission system. Before publishing the site, connect the Contact form and replace local email/resource storage with a secured backend and database, add appropriate privacy information and retention rules, and keep Inventory answers separate from every contact or lead record. Proposed resources must continue to require review before publication.

Use [LAUNCH_TODO.md](LAUNCH_TODO.md) as the separate prioritized checklist for analytics, conversion tracking, SEO, privacy/consent, hosting, performance, accessibility, security, moderation, and post-launch experimentation.

## Project Guidance

- `REQUIREMENTS.md` defines the MVP behavior.
- `AGENTS.md` defines the recommended build sequence.
- `LAUNCH_TODO.md` defines the production launch and growth work that is intentionally outside this offline MVP.
- The repository's original Self-Patching material defines the conceptual model and wording boundaries.
