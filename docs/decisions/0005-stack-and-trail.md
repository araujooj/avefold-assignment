# ADR 0005 — Share one memory order across the stack and trail

Updated in the fourth card study · [Discovery question 10](../discovery/01-positioning.md)

## Context

Readers can follow a link to a familiar memory, bring a sheet to the front or retrace an earlier visit. The trail used to show every visit while the stack showed one sheet per memory. This gave the same collection two different counts.

## Decision

[The memory store](../../src/lib/stack/memories.ts) saves only the sequence of visits in each browser history entry. It replays that sequence into an ordered Set, moving each visited ID to the end. The resulting snapshot drives the card counter, stack depth, Three.js sheets, fallback list, trail dots, rows and current marker. The Astro site and standalone study use the same store.

- Following a link or bringing a sheet forward records a visit. Only a new ID increases the count.
- Selecting a trail row returns to the last visit to that ID. Its row number can differ from its position in browser history.
- Back and Forward restore the snapshot for that point in the visit sequence. Older entries can contain a redundant deck, which the store ignores.

## Consequences

After Profile → VectorVest → Niv → VectorVest, both views show Profile → Niv → VectorVest. Selecting Profile moves back three visits. Pressing Back from the original four-visit sequence moves back one visit and restores Profile → VectorVest → Niv.

## Revision for study 03

The physical demonstration made the edge of the pack a distinct part of the interaction. The pack turns around its vertical axis and pauses briefly at 90 degrees. Spreading continues the same motion until the labels on the reverse are legible. The scene and camera stay in place, and each memory retains its own mesh group throughout the shuffle.

## Revision for study 04

A sideways drag now tilts the pack until release, when a fixed 450 ms animation takes over. Fast and slow gestures share the same edge-on pause. The return turn uses the same duration whether the reader keeps the current sheet or promotes another one. Each sheet is twice as thick as in study 03. Reduced motion skips the turn.
