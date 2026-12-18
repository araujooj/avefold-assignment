# ADR 0005 — Keep card order and reading history separate

Implemented in the second card study · [Discovery question 10](../discovery/01-positioning.md)

## Context

Readers want to revisit a physical sheet without discarding other sheets. They also need to retrace their path to a particular visit, including a repeated visit to the same note.

## Decision

Store two ordered lists of Markdown IDs in each browser history entry. The trail contains chronological visits. The deck runs from bottom to front.

- Following a link adds a visit and a sheet.
- Choosing an earlier sheet in the stack moves just that occurrence to the front and records a visit. Selecting the front card simply folds the stack back together.
- Back, Forward and selecting an entry in the trail restore the saved pair of lists. They never manufacture a visit.

## Consequences

After reading Profile → VectorVest → Niv, promoting Profile leaves three cards in the order VectorVest → Niv → Profile and four visits in the trail. Back restores the previous stack with Niv at the front.

## Revision for study 03

The physical demonstration made the edge of the pack a distinct part of the interaction. The pack turns around its vertical axis and pauses briefly at 90 degrees. Spreading continues the same motion until the labels on the reverse are legible. The scene and camera stay in place, and each occurrence retains its own mesh group throughout the shuffle.

The reading view draws up to six underlying sheets. Longer stacks pan through the spread. Each distinct memory has a shared reverse texture, while repeated visits retain individual positions. The history entries still store complete snapshots of the two lists. Review that storage cost if trails become long.
