# Self-Patching Landing Page — MVP Requirements

## 1. Goal

Build a simple public website for the **Self-Patching Approach**.

The original Self-Patching work provided in this project is the **source of truth** for:
- terminology;
- three pillars;
- Awareness Growth System;
- Inventory questions;
- disclaimers;
- descriptions of the approach.

Do not invent new psychological claims.

The site must work without user registration.

---

## 2. Languages

The full website must be available in:

- English
- Azerbaijani
- Russian

Add a simple language switcher:

`EN | AZ | RU`

Keep translations in separate localization files rather than duplicating pages.

---

## 3. Main Pages

The MVP needs only these sections/pages:

1. Home
2. Approach
3. Test
4. Resources
5. Contact
6. Download White Paper

A simple single-page layout with separate routes for Test and Resources is also acceptable.

---

## 4. Home / Approach

Explain the framework briefly.

Show:

### What is Self-Patching?

A short explanation based on the original work.

### Three Pillars

- Physical Awareness
- Intellectual Awareness
- Existential Awareness

Each pillar should have a short description and its main topics.

### Awareness Growth System

Show the cycle:

`Observe → Reflect → Adjust → Practice → Review`

Keep this section visual and simple.

Conversion hierarchy:

1. Start the private Reflection.
2. Get the white paper directly from the hero or after results.
3. Explore Resources.

The first action must carry the strongest visual weight; the resource path is a
tertiary action. Wording must remain honest about the current email-gated local
PDF flow.

---

## 5. Self-Patching Test

Use the **30 questions from the Self-Patching Inventory** in the original work:

- 10 Physical Awareness
- 10 Intellectual Awareness
- 10 Existential Awareness

Use a 1–5 answer scale:

1. Rarely true
2. Occasionally true
3. Sometimes true
4. Usually true
5. Consistently true

Before the test, show a short disclaimer:

> The Self-Patching Inventory is a reflective developmental tool. It is not a clinical, medical, psychological, or psychometric diagnostic instrument.

---

## 6. Test Results

After completion, immediately show three results:

- Physical Awareness
- Intellectual Awareness
- Existential Awareness

The result is a **Reflection Profile**, not a diagnosis and not an objective measure of how self-aware a person is.

Show simple bars or circles for the three domains.

Also identify the user's lowest-rated questions/topics.

Use these to generate approximately **3–5 areas worth exploring**.

---

## 7. Recommendations

Recommendations should be simple and deterministic.

Do not require an AI API.

Each Inventory question should map to:

`Question → Topic → Suggested small action → Relevant resources`

Example:

`Poor sleep score → Sleep → Observe sleep/wake time for 7 days → Sleep resources`

Recommendations should follow the Self-Patching philosophy of small sustainable patches.

Avoid medical diagnosis, treatment advice, medication recommendations, or unsupported psychological claims.

---

## 8. Resources

The coding agent will have access to a folder containing resources.

Create a Resources page.

Each resource should have basic metadata:

- title
- short description
- pillar
- topic/tags
- type
- public link (use an explicit GitHub source-page link for repository-backed records)
- language if known

Users should be able to:

- see all resources;
- filter by Physical / Intellectual / Existential;
- combine the pillar filter with a resource-type filter that covers every listed resource;
- search by title or topic;
- select a random resource from the current filtered results without opening it automatically;
- open or download a resource.

Resources should also be used by the Test recommendation system.

---

## 9. Suggest a Resource

On the Resources page, add a simple **Suggest a Resource** form.

Fields:

- Resource title *
- Pillar *
- Resource type *
- Description *
- URL (optional)
- Tags (optional)
- Why it is useful (optional)
- Email (optional)
- Public contributor credit checkbox (off by default)
- Public display name * (only when credit is requested)
- Public profile/site link (optional)
- Short public message to readers (optional)

Pillar options:

- Physical Awareness
- Intellectual Awareness
- Existential Awareness

Submitted resources must **not appear publicly automatically**.

Store them as:

`pending`

Possible statuses:

`pending | approved | rejected`

Only approved resources can become part of the official Resources Library.

Contributor details in a pending local suggestion are a request, not public content. A reviewer must separately approve the resource and add an explicit approved contributor block to canonical `resources.json`. Only then may the resource card show the contributor name, link the name to a validated http(s) profile, and expose the public message through hover, keyboard focus, and click/tap. Private review notes and email addresses must never appear on cards.

No login is required.

For MVP, URL-based suggestions are enough. Do not build complex public file-upload functionality unless it is already easy to support safely.

---

## 10. Contact

Add a Contact section for questions, feedback, contributions, and collaboration proposals.

Fields:

- Name *
- Email *
- Reason for writing *
- Organization (optional)
- Message *

In the local offline MVP, contact messages must be stored separately as `pending`, clearly labeled as local-only and not sent, and must never include or connect to Inventory answers. A secured delivery backend or verified public contact channel is required before public launch.

---

## 11. White Paper Download

The visitor can download the Self-Patching PDF after entering an email address.

Flow:

`Download button → Email form → Submit → Download link`

Minimum field:

- Email *

Store:

- email
- selected language
- date/time

Marketing subscription is NOT required.

If marketing consent is later added, it must be separate and optional.

---

## 12. Privacy

The Test should work without requiring email.

Prefer calculating the test result in the browser.

Do not connect test answers to the visitor's email.

Do not send individual test answers to analytics.

---

## 13. Design

The website should feel:

- modern;
- calm;
- clear;
- intelligent;
- slightly technology-oriented.

Avoid:

- therapy-style design;
- mystical imagery;
- generic wellness stock photos;
- overly complicated dashboards.

Mobile experience is important.

---

## 14. Suggested Technical Stack

Keep the implementation simple.

Recommended:

- Next.js
- TypeScript
- Tailwind CSS
- simple JSON/Markdown content files
- SQLite for email leads and proposed resources

Equivalent simple technologies are acceptable if easier for the agent.

Do not add unnecessary infrastructure.

---

## 15. Content Files

Create simple structured files such as:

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

The agent should extract the 30 Inventory questions and framework structure from the original Self-Patching work.

Do not hard-code all content inside UI components.

---

## 16. MVP Definition of Done

The project is complete when a visitor can:

1. Open the site in English, Azerbaijani, or Russian.
2. Understand what Self-Patching is.
3. See the three pillars.
4. See the Awareness Growth System.
5. Complete the 30-question test.
6. Immediately receive a Reflection Profile.
7. See 3–5 relevant recommendations.
8. Open recommended resources.
9. Browse/search the Resources Library, combine pillar and type filters, and pick a random matching resource.
10. Suggest a typed resource and choose whether to request public contributor credit.
11. Read approved contributor messages using hover, keyboard, or touch when attribution exists.
12. Open and test the Contact form with a clear local-only status.
13. Enter an email and download the white paper.
14. Use the site comfortably from a phone.

---

## 17. Important Product Rule

Do not tell the visitor:

> “This test tells you how self-aware you are.”

The correct message is:

> “This reflection can help you notice areas that may be worth exploring.”

The website should support the core loop:

**Observe → Reflect → Adjust → Practice → Review**
