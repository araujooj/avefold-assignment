# ADR 0006 — Publish static memories with Astro and enhance the card in place

Accepted · 18 December 2026

## Context

The [linked notes](0002-connected-markdown.md) need individual URLs. During an exploration, [the same physical cards](0005-stack-and-trail.md) should remain on screen. Gabriel selected Astro, Tailwind and Base UI for the first implementation.

## Decision

Astro builds one HTML page per curated Markdown file. Each page contains its current reading face and inert templates for the other memories. Normal links work without JavaScript. The explorer intercepts ordinary same-site memory clicks, records the URL and history state, then replaces only the reading face. Modified clicks and external links keep browser behavior.

React hydrates two Base UI components, the color radio group and the memory trail dialog. Tailwind utilities style their states and use the same CSS variables as the reference board. The dialog subscribes to the [same memory snapshot](0005-stack-and-trail.md) that the explorer reads. Theme changes update the root attribute and the lighting in the scene.

The 3D renderer loads independently. The site and standalone study share the Blender geometry, motion, canvas prints, tilt and selection logic. A list of buttons remains usable if WebGL fails or the visitor opens the pack before it finishes loading.

## Consequences

The five current pages can be hosted as static files. Loading the small collection together keeps turns immediate and lets the same canvas survive navigation. A large collection would repeat too much HTML per page. Revisit template loading before expanding into a full garden.

The first build mistook the Niv website for a relative Markdown file. Link resolution now checks URL schemes before extensions. The [browser tests](../../tests/portfolio.spec.ts) cover this case and exercise the stack with and without WebGL.
