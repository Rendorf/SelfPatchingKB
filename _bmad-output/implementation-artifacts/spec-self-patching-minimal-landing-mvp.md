---
title: "Self-Patching landing page: minimal public offering"
type: 'feature'
created: '2026-08-12'
status: 'done'
baseline_commit: 'c022d2cb503f5b9cde30ba23556b3a02d48c63af'
review_loop_iteration: 0
context:
  - '{project-root}/14-projects/self_patching_landing_agent/index.html'
  - '{project-root}/14-projects/self_patching_landing_agent/assets/app.js'
  - '{project-root}/14-projects/self_patching_landing_agent/scripts/build-static-data.mjs'
  - '{project-root}/14-projects/self_patching_landing_agent/scripts/validate-offline.mjs'
  - '{project-root}/14-projects/self_patching_landing_agent/AGENTS.md'
---

## Intent

Current landing content still positions reflection as a required center section and includes a full recommendation/restart workflow. This blocks the goal of a super-simple public entry experience focused on:

1) reading the paper and  
2) exploring curated resources.

The objective is to ship a lower-friction MVP that can start attracting the right audience quickly, while preserving the offline/no-account/explicit-boundary ethos of the existing project.

Approach: restructure the page into a purpose-first flow and keep implementation minimal by reusing existing data/localization architecture, while disabling or hiding reflection-only modules that dilute first-contact conversion.

## Boundaries & Constraints

**Always:**  
1. Keep no-account, offline-first behavior and no backend dependency for the MVP.  
2. Preserve source truth in JSON/locales and keep generated bundle rebuilds explicit.  
3. Preserve ethical language: no clinical, psychometric, medical, or diagnostic claims.  
4. Keep code changes confined to the landing project scope (`14-projects/self_patching_landing_agent`).

**Ask First:**  
1. Should we also remove the "Suggest resource" form in this MVP, or keep it hidden behind a "later update" switch only?  
2. Can we simplify PDF access to a direct open/download only, without collection flow in this phase?

**Never:**  
1. Add user accounts, auth, or remote backends.  
2. Introduce monetization mechanics inside this MVP (checkout, paywall, or gated access).  
3. Present the reflection as a clinical or objective measurement.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| HAPPY_PATH | Visitor lands on page with JS enabled. | Hero and onboarding copy are visible, `Read the paper` and `Explore resources` are primary actions, and the resources pane is discoverable. | Fall back to static DOM copy from existing template; no dynamic runtime crash. |
| ERROR_CASE | Browser blocks `localStorage` or JavaScript throws during init. | UI still renders static sections and content, including the hero and resource call-to-action. | App bootstrap catches storage failures and degrades to in-memory state only; no hard error dialog. |
| ERROR_CASE | Locale file missing key or malformed content. | UI uses English fallback for missing labels and continues rendering main flow. | Validation command must catch stale/malformed locale sources before publish. |
| EDGE_CASE | Resource list is empty. | Resources section shows an empty-state message and clear instructions for adding a new contribution path in future phase. | Do not crash rendering loop; keep count visible and filters usable. |

## Code Map

- `14-projects/self_patching_landing_agent/index.html` -- Restructure sections/order, navigation labels, and primary CTA placement for paper + resources-first conversion path.
- `14-projects/self_patching_landing_agent/assets/app.js` -- Disable assessment path rendering/interaction in default mode and route nav behavior to paper and resources; keep i18n and data handling robust.
- `14-projects/self_patching_landing_agent/assets/styles.css` -- Optional cleanup for removed reflection-focused spacing/state if orphaned classes persist.
- `14-projects/self_patching_landing_agent/scripts/build-static-data.mjs` -- Keep source validation pass as part of release checks after any locale/data edits.
- `14-projects/self_patching_landing_agent/scripts/validate-offline.mjs` -- Re-run to validate the offline bundle and local assets after behavior change.
- `14-projects/self_patching_landing_agent/data/framework.json` -- Optional, only if framework content text needs alignment with simplified entry messaging.
- `14-projects/self_patching_landing_agent/locales/en.json`, `14-projects/self_patching_landing_agent/locales/az.json`, `14-projects/self_patching_landing_agent/locales/ru.json` -- New wording for minimal-first-time flow and explicit boundary copy.
- `14-projects/self_patching_landing_agent/README.md` -- Update user-facing description to match simplified scope.

## Tasks & Acceptance

**Execution:**
- [x] `14-projects/self_patching_landing_agent/index.html` -- Move to a minimal content hierarchy where paper and resources are primary actions and reflection is explicitly optional/secondary. -- Reduces confusion and shortens first-paint decision path.
- [x] `14-projects/self_patching_landing_agent/assets/app.js` -- Remove/disable required-entry dependencies on the assessment pipeline; keep rendering for section navigation and resource interactions. -- Keeps behavior aligned with MVP scope.
- [x] `14-projects/self_patching_landing_agent/assets/styles.css` -- Remove or neutralize orphaned styles tied to removed mandatory test controls if they break layout. -- Prevents visual leftovers and dead UI state.
- [x] `14-projects/self_patching_landing_agent/locales/en.json` -- Rewrite copy for hero, CTA, sections, and disclaimers to match minimal paper+resources framing. -- Aligns copy with intended target user and conversion path.
- [x] `14-projects/self_patching_landing_agent/locales/az.json` and `14-projects/self_patching_landing_agent/locales/ru.json` -- Mirror copy shape from English for consistency while preserving existing translation quality. -- Supports consistent messaging across languages.
- [x] `14-projects/self_patching_landing_agent/data/resources.json` and `14-projects/self_patching_landing_agent/data/framework.json` -- Reconfirm minimal messaging tags and content fields are aligned. -- Keeps recommendations/search trustworthy.
- [x] `14-projects/self_patching_landing_agent/scripts/build-static-data.mjs` -- Run bundle regeneration and ensure generated bundle matches sources. -- Guarantees runtime data integrity.
- [x] `14-projects/self_patching_landing_agent/README.md` -- Update scope note to state MVP purpose and excluded features. -- Sets maintenance expectation.

**Acceptance Criteria:**
- Given a fresh visit, when the page loads, then primary actions are clearly about reading the paper and exploring resources with no forced assessment checkpoint first.
- Given JavaScript state initialization, when visitor disables storage or runs in restricted mode, then paper/resources CTAs remain clickable and resource browsing still works.
- Given any invalid locale key, when rendering occurs, then English fallback is used and no section becomes inaccessible.
- Given no local resource records, when the user opens resources, then an explicit empty-state message is shown and filters remain operable.
- Given no backend, when user submits any currently supported forms, then no network calls are attempted and submissions stay local-only as before.

## Spec Change Log

## Design Notes

Keep architecture single-flow: hero → approach → resources → download, with “reflection” as optional context if retained at all. The page should feel like an entry point for people who already want to grow, not a funnel that requires 30 question commitment before value is visible.

## Verification

**Commands:**
- `cd /Users/vusalkhalilov/AgentMemory/self-patching-okf-v3.2/14-projects/self_patching_landing_agent && node scripts/build-static-data.mjs --check` -- expected: SUCCESS: sources and generated bundle match.
- `cd /Users/vusalkhalilov/AgentMemory/self-patching-okf-v3.2/14-projects/self_patching_landing_agent && node scripts/validate-offline.mjs` -- expected: SUCCESS: no missing locale/data/runtime wiring regressions.

## Suggested Review Order

**Entry flow and optional reflection gating**

- App startup is the primary entrypoint; it seeds language, local/offline state, routes, and optional assessment visibility.
  [`assets/app.js:1615`](../../14-projects/self_patching_landing_agent/assets/app.js#L1615)

- Hero and top-level navigation encode the paper/resources-first conversion flow.
  [`index.html:44`](../../14-projects/self_patching_landing_agent/index.html#L44)

**Core feature modules**

- Pillar and cycle rendering validates the conceptual content shown in the “How it works” section.
  [`assets/app.js:460`](../../14-projects/self_patching_landing_agent/assets/app.js#L460)

- Resource discovery (filters, search, random pick, empty-state) is the main value path for this MVP.
  [`assets/app.js:774`](../../14-projects/self_patching_landing_agent/assets/app.js#L774)

- Assessment and suggestion handlers remain optional and local-only, with clear state separation.
  [`assets/app.js:1394`](../../14-projects/self_patching_landing_agent/assets/app.js#L1394)

- Download CTA and result-to-link flow is isolated from assessment state and stays offline-first.
  [`assets/app.js:1487`](../../14-projects/self_patching_landing_agent/assets/app.js#L1487)

**Data, localization, and verification**

- Offline data bundle is the runtime input for all app rendering.
  [`assets/data.generated.js:1`](../../14-projects/self_patching_landing_agent/assets/data.generated.js#L1)

- Locale fallbacks and translations define multilingual behavior and copy controls.
  [`locales/en.json:1`](../../14-projects/self_patching_landing_agent/locales/en.json#L1)

- Runtime validation scripts guarantee the offline bundle and locale/runtime wiring remain aligned.
  [`scripts/build-static-data.mjs:1`](../../14-projects/self_patching_landing_agent/scripts/build-static-data.mjs#L1)
  [`scripts/validate-offline.mjs:1`](../../14-projects/self_patching_landing_agent/scripts/validate-offline.mjs#L1)
