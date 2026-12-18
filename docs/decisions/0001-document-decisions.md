# ADR 0001 — Keep discovery notes and decisions with the project

Accepted · 18 December 2026

## Context

Gabriel wants to preserve the reasoning behind the portfolio as it grows beyond the initial profile card. Discovery sessions include ideas that may change before implementation.

## Decision

Keep Markdown documentation in `docs/`. Record questions, answers and open proposals in `discovery/`. When a choice affects how the site is built or maintained, write a numbered architecture decision record in `decisions/` with its status, context, decision and consequences. Link to the conversation notes that informed it.

## Consequences

The rationale can travel with the code and be read with any Markdown editor. We need to update the notes as questions are answered and link superseded decisions to their replacements. Public-facing copy can draw on this material without exposing private notes or account details.

Originating discussion in [discovery session 01](../discovery/01-positioning.md).
