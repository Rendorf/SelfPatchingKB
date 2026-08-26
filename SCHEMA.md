# Self-Patching OKF 4.0 Schema

## Resource record

Every file below `01-resources/artifacts/<type>/` begins with YAML frontmatter:

```yaml
---
id: resource.book.atomic-habits
title: "Atomic Habits"
type: book
status: seed
work_id: work.book.atomic-habits
language: en
domains:
  - intellectual-awareness
tags:
  - habits
source: legacy-resource-catalog
evidence_level: unassessed
image: "https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg?default=false"
image_source: open-library-covers
isbn: "9780735211292"
isbn_url: "https://openlibrary.org/isbn/9780735211292"
amazon_url: "https://www.amazon.com/s?k=9780735211292"
enrichment: metadata-enriched
---
```

Required fields:

- `id`: globally unique dotted identifier, `resource.<type>.<slug>`.
- `title`: human-readable artifact name.
- `type`: one of `app`, `book`, `course`, `film`, `music`, `poetry`, `topic`, `video`, `website`.
- `status`: `seed`, `needs-review`, `curated`, `verified`, or `deprecated`.
- `domains`: one or more of `physical-awareness`, `intellectual-awareness`, `existential-awareness`, `cross-domain`.
- `tags`: one or more controlled kebab-case tags represented in `01-resources/indexes/by-tag/`.
- `language`: `en`, `ru`, `az`, `tr`, `uz`, `kk`, `mul`, `und`, or `zxx`; each book edition uses one concrete language.
- `source`: provenance identifier or source URL; it answers where this record came from.
- `evidence_level`: `unassessed`, `experiential`, `mixed`, or `research-supported`.
- `image`: a reliable HTTPS image URL or `../../assets/placeholder.svg`.
- `image_source`: `open-library-covers`, `publisher-catalog`, `apple-search-api`, `youtube-thumbnail`, or `local-placeholder`.
- `enrichment`: `metadata-enriched` for an original migrated record or `language-copy` for a confirmed added edition.

Optional fields include `available_languages`, `creators`, `aliases`, `url`, `published`, `related`, and `metadata_sources`. Missing facts must be omitted rather than guessed.

## Works and editions

Book editions and other translated copies use a shared `work_id`, such as `work.book.atomic-habits`. Their record IDs and filenames end in a language suffix. A confirmed edition may add:

- `isbn`: normalized ISBN-10 or ISBN-13.
- `isbn_url`: the matched bibliographic record.
- `amazon_url`: an ISBN-based search URL, not a guessed product detail page.
- `open_library_edition`: the matched edition page when available.

If an ISBN is present, both `isbn_url` and `amazon_url` are required. An ISBN does not establish that unverified translations exist.

## Lifecycle

- `seed`: imported or proposed; identity and metadata may need review.
- `needs-review`: identity is ambiguous enough that automated consolidation would be unsafe.
- `curated`: identity and core metadata reviewed.
- `verified`: provenance and substantive claims checked against reliable sources.
- `deprecated`: retained for traceability but not recommended for normal use.

Lifecycle status is separate from evidence level. Neither presence nor status implies endorsement.

## Other record types

Research, practice, pathway, and contribution templates define their own minimal frontmatter. They link to resources by stable ID and use Markdown links for human navigation.

## Relationships

Use `related` only for meaningful direct relationships and store target IDs. Do not add symmetric links without a reason. Domain and tag membership is represented only in frontmatter; index pages are rebuilt navigation views.
