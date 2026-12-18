# ADR 0002 — Use linked Markdown for the portfolio

Accepted · 18 December 2026

## Context

Gabriel wants a focused profile card that visitors can explore like a small collection of connected notes. Eventually he wants to manage the collection from Niv. See [discovery question 03](../discovery/01-positioning.md).

## Decision

Keep visitor-facing Markdown in [content/](../../content/index.md) and project records in [docs/](../README.md). The profile is the entry point. Its three skills link to notes, and contextual links let readers follow a connection directly to another note.

Use ordinary relative Markdown links. The link text describes the connection. Derive navigation from the files so the author only needs to maintain each link in one place. Keep presentation details out of the notes.

## Consequences

We can test paths in a Markdown reader before building the interface. The site will need to resolve local links, provide a way back to the profile and check for broken links when files move. Only the curated collection belongs in the published site.

A future Niv integration could supply the same collection. Import, synchronization and an expanded digital garden are outside the first release. No CMS API or publishing workflow is assumed.
