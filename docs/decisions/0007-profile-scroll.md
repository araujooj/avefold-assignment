# ADR 0007 — Keep reading position separate from memory visits

Accepted · 18 December 2026 · [Profile session](../discovery/02-profile.md)

## Context

The same person may skim every role before opening one project. Creating a visit for each company would change the [stack and trail](0005-stack-and-trail.md) just by scrolling.

## Decision

The profile URL covers the card and the entire work index. The company names, dates, role descriptions, outcomes and memory links live in a table in [the profile note](../../content/index.md). The [work index](../../src/components/WorkIndex.astro) derives both navigation and reading entries from those rows. The linked memory's filename identifies its [drawing](../../src/lib/figures.ts) and [logo](../../src/assets/companies/) across the index, reading face and 3D stack.

Use ordinary fragment links for the index, individual roles and the card. With JavaScript, move focus and scroll within the current history entry. Without it, the browser can follow the anchors. Only following a memory link adds a visit. The explorer pushes the next URL before scrolling to the summary, leaving the previous position available for browser history restoration.

## Consequences

The active company is local to the index. The profile and its illustration markup stay mounted but hidden on other memory routes so the same scene survives navigation. Revisit this tradeoff before shipping several long illustrated articles on every route.

Test scrolling and direct company jumps, opening an existing story, returning with Back, and reaching the card from the last role on a small screen.
