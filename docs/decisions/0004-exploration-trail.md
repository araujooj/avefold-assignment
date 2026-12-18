# ADR 0004 — Keep the visitor’s trail separate from the notes

Accepted · 18 December 2026

## Context

Gabriel writes links between ideas. Two people can reach the same note through different links. Each should be able to retrace their own route. See [discovery question 05](../discovery/01-positioning.md).

## Decision

Keep the authored connections in [Markdown](0002-connected-markdown.md). Track each visitor’s ordered sequence of cards separately in the browser. The first release lets readers inspect their trail and return to an earlier step. This is the assignment’s additional feature.

The trail represents visits, so opening the same note twice through different links can produce two distinct steps. Returning to an earlier step moves the reader to that occurrence. It should never create an extra visit just because the reader went back.

## Consequences

The same note can appear in many trails without duplicating its content. Readers can explore without an account. Bookmarks, export and sharing are future features. Durability across sessions and the exact visual presentation remain open.

## Scenarios to test during implementation

- Compare **Profile → Niv** with **Profile → VectorVest → Niv**. Both show the same Niv story with different trails.
- Follow **Profile → VectorVest → Connected writing → Niv → VectorVest**. Select the earlier VectorVest entry. Back should now lead to Profile.
- Open the trail by keyboard or touch, identify the current step by name and return to an earlier card. Verify that the browser’s Back action agrees with the card’s Back control.
