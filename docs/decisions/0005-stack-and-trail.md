# ADR 0005 — Keep card order and reading history separate

Implemented in the second card study · [Discovery question 10](../discovery/01-positioning.md)

## Context

Readers want to revisit a physical sheet without discarding other sheets. They also need to retrace their path to a particular visit, including a repeated visit to the same note.

## Decision

The chronological trail records every visit. An ordered JavaScript Set holds the unique memory IDs from the bottom sheet to the front. [The shared implementation](../../src/lib/stack/memories.ts) saves arrays in browser history and rebuilds the Set from the trail on restore. This also handles earlier snapshots with duplicates.

- Following a link adds a visit. A new memory adds a sheet. Revisiting a memory removes its ID from the Set and adds it back at the front of the pack.
- Choosing an earlier sheet in the stack moves the existing sheet to the front and records a visit. Selecting the front card simply folds the stack back together.
- Back, Forward and selecting an entry in the trail restore the saved pair of lists. They never manufacture a visit.

## Consequences

After reading Profile → VectorVest → Niv, promoting Profile leaves three cards in the order VectorVest → Niv → Profile and four visits in the trail. Back restores the previous stack with Niv at the front.

## Revision for study 03

The physical demonstration made the edge of the pack a distinct part of the interaction. The pack turns around its vertical axis and pauses briefly at 90 degrees. Spreading continues the same motion until the labels on the reverse are legible. The scene and camera stay in place, and each memory retains its own mesh group throughout the shuffle.

## Revision for study 04

Repeated visits used to add physical copies of the same memory. Gabriel chose a unique sheet per memory, keeping the visit history intact. After Profile → VectorVest → Niv → VectorVest, the deck reads Profile → Niv → VectorVest and the trail retains all four visits.

A sideways drag now tilts the pack until release, when a fixed 960 ms animation takes over. This gives fast and slow gestures the same edge-on pause. Each sheet is twice as thick as in study 03. Reduced motion skips the turn.
