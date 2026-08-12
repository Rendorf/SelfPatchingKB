# AGENTS.md — Instructions for the Coding Agent

## Objective

Build the Self-Patching landing-page MVP described in `REQUIREMENTS.md`.

Keep the project simple.

Do not add features that are not required for the MVP.

---

## Step 1 — Read the Source Material

Before writing website copy:

1. Read the original Self-Patching work provided in the project.
2. Treat it as the source of truth.
3. Extract:
   - short description of Self-Patching;
   - three pillars;
   - Awareness Growth System;
   - 30 Inventory questions;
   - important disclaimers.

Do not change the conceptual model.

---

## Step 2 — Inspect Resources

Read the resource folder available in the project.

Create `data/resources.json`.

For each useful resource record:

- title;
- description;
- pillar;
- tags/topics;
- path or URL;
- resource type;
- language if known.

Do not invent missing authors or metadata.

---

## Step 3 — Prepare Content

Create:

```text
data/framework.json
data/assessment.json
data/resources.json
data/recommendation-map.json
```

`assessment.json` must contain all 30 Inventory questions.

`recommendation-map.json` should connect each question/topic to:
- one small suggested patch;
- relevant resource tags.

---

## Step 4 — Prepare Languages

Create:

```text
locales/en.json
locales/az.json
locales/ru.json
```

English should follow the original work.

Translate the website and Inventory into Azerbaijani and Russian while preserving meaning.

Keep terminology consistent.

---

## Step 5 — Build the Website

Build:

- Home / Approach
- Test
- Results
- Resources
- Suggest a Resource
- Contact
- Download White Paper

Keep navigation minimal.

The conversion hierarchy is Reflection first, white paper second, and resource
exploration third. Keep CTA wording honest about any email step.

---

## Step 6 — Build the Test

Implement:

- 30 questions;
- 1–5 answers;
- progress indicator;
- immediate result;
- three domain scores;
- lowest-topic detection;
- 3–5 recommendations.

Do not call an LLM to calculate results.

Do not present the result as diagnosis or validated psychometric measurement.

---

## Step 7 — Connect Resources

Recommendations should select resources using tags.

Example:

`assessment question → sleep → resource tag "sleep"`

If no matching resource exists, still show the suggested patch.

---

## Step 8 — Build Resource Suggestions

Create a simple form.

Require both pillar and normalized resource type so pending submissions can be reviewed consistently with the official library filters.

Offer an unchecked public-credit option. When selected, collect a display name, optional public link, and optional reader note. Store this as a contributor request with explicit consent evidence; keep it separate from the private review note and email.

Store submissions separately from official resources.

New submissions start with:

`status = pending`

Do not publish them automatically.

Cards may render contributor details only from an explicitly approved contributor block in canonical resource data. Local pending records are never a publication source, even if their local status is edited.

For MVP, supporting a URL is enough. Avoid unnecessary file-upload complexity.

---

## Step 9 — Build Contact

Create a contact form for questions, feedback, contributions, and collaboration.

For the offline MVP, save messages separately as pending local-only records and state clearly that they have not been sent. Do not connect messages to Inventory answers or imply delivery without a configured backend or verified contact channel.

---

## Step 10 — Build PDF Download

Create:

`email → submit → download`

Save the email and selected language.

Do not require email for the Test.

Do not connect Test answers with the email record.

---

## Step 11 — Verify

Before considering the work finished, verify:

- EN / AZ / RU work;
- all 30 questions are present;
- test works on mobile;
- result appears immediately;
- recommendations connect to resources;
- resource search combines correctly with pillar and type filters;
- the random picker uses only current filtered official resources, avoids an immediate repeat, announces and focuses the pick, and never opens it automatically;
- typed resource proposal is stored as pending;
- contributor opt-in is off by default; hidden fields are disabled and cleared; approved card notes work by hover, focus, click/tap, and Escape;
- contact messages stay separate, local-only, and explicitly not sent;
- email capture works;
- PDF download works;
- no clinical or diagnostic claims were added.

---

## Development Principle

Prefer:

**simple code + structured content + easy maintenance**

over:

**complex architecture + unnecessary abstractions**

If a technical decision is not specified, choose the simplest reliable implementation.
