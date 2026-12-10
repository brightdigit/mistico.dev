# Guides: content guide

Guides live in `src/content/guides/*.md` and are published at `/guides/<slug>/`. Each one solves a CloudKit problem developers search for, then shows where Mistico helps. The problem comes first; the product is the last section.

## Picking a topic

Start from the ranked pain points in [`cloudkit-pain-points.md`](https://github.com/brightdigit/Mistico/blob/main/docs/research/cloudkit-pain-points.md) §3 (in the app repo, brightdigit/Mistico). Prefer topics with a searchable error string or a question developers type verbatim ("Field 'recordName' is not marked queryable", "works in Xcode but not TestFlight").

## Frontmatter

```yaml
title: Fix "Field 'recordName' is not marked queryable"   # H1 and <title>; ≤ 70 chars
description: One or two sentences for search results.        # ≤ 160 chars
published: 2026-11-25
updated: 2026-11-25        # optional
cluster: queries           # queries | environments | core-data | credentials | conflicts | limits
targetQueries:             # what people search for; used to check the copy, not rendered
  - field recordname is not marked queryable
related: [cloudkit-indexes-explained]   # slugs of other guides
draft: false               # true keeps it out of the build
```

## Structure

1. **The short answer** in the first paragraph: the fix, in one or two sentences, for people who only read that.
2. **Why it happens**, with Apple's own wording quoted and linked.
3. **Steps** in the CloudKit Console (or cktool), numbered, naming the exact buttons.
4. **Gotchas**: the second thing that goes wrong.
5. **Where Mistico helps**: one short section, held to `docs/positioning.md`. Say what Mistico does and doesn't do.

The layout adds related guides and the call to action, so don't add a CTA in the text.

## Rules

- Every factual claim about CloudKit links to Apple docs, a WWDC session, or a forum answer from Apple staff. Use the sources in [`cloudkit-pain-points.md`](https://github.com/brightdigit/Mistico/blob/main/docs/research/cloudkit-pain-points.md).
- Use the exact error strings, in code formatting.
- No claims outside `docs/positioning.md` ("never say" list).
- Write for people who know Swift and Xcode but not CloudKit's server side.
- Link from guide to guide with `/guides/<slug>/`. Link the comparison page when the Console vs Mistico split comes up.
