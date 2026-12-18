# ADR 0003 — Render the profile card in 3D

Accepted · 18 December 2026

## Context

Gabriel wants the card itself to be a three-dimensional object. The same experience must accommodate a short introduction and deeper reading on phones and desktops. See [discovery question 03](../discovery/01-positioning.md).

## Decision

Model the card in Blender and render it in the browser with Three.js. Keep variable content such as the name, skills and project notes independent of the model so editing Markdown never requires a new Blender export.

## Consequences

Prototype the card at phone width early. Check text legibility in both themes, keyboard and touch access, reduced motion and the experience without WebGL. The current proposal is to align semantic HTML with the 3D surface and reuse it as the fallback. Validate that alignment before committing to a specific rendering technique.

The physical form, materials and transition between notes remain open.
