# Gabriel Araujo Rudy’s portfolio

The first release is a responsive profile card for the AveFold assignment. It should also work as Gabriel’s personal portfolio after the hiring process. Keep the public copy independent of the assignment.

## Where to start

- [Astro portfolio](../README.md) gives local setup, build and test instructions.
- [Physical card study](../card-study.html) tests tilt, circuit lighting and the memory trail. [Build notes](design/card/README.md) explain how to reproduce it.
- [Interactive reference board](../reference-board.html) previews both themes with visual studies and interactive component examples.
- [Design system](../DESIGN.md) records the materials, theme tokens, type and component behavior.
- [Profile card](../content/index.md) starts the collection of linked Markdown drafts for the site.
- [Discovery session 01](discovery/01-positioning.md) records Gabriel’s goals, the story behind Niv and the open design question.
- [Discovery session 02](discovery/02-profile.md) covers the profile work index and the relationship between scrolling and the card stack.
- [Memex concept study](design/memex.md) explores how a physical card could show the path a reader takes through the notes.
- [Reel study](design/reel-study.md) compares the timing, light and surface details of Gabriel’s two video references.
- [Profile and experience](profile.md) contains the résumé evidence behind the notes.
- [ADR 0001](decisions/0001-document-decisions.md) explains how we record decisions as the project evolves.
- [ADR 0002](decisions/0002-connected-markdown.md) describes the linked Markdown collection and future Niv integration.
- [ADR 0003](decisions/0003-3d-profile-card.md) records the choice of Blender and Three.js for the card.
- [ADR 0004](decisions/0004-exploration-trail.md) defines what the visitor’s trail remembers and how to test it.
- [ADR 0005](decisions/0005-stack-and-trail.md) explains how the trail and stack share one order while browser history preserves every visit.
- [ADR 0006](decisions/0006-astro-and-base-ui.md) records the static routes, Base UI controls and shared Three.js scene.
- [ADR 0007](decisions/0007-profile-scroll.md) explains how to return to a role without adding extra memory visits.

## First release

- Show Gabriel’s name, role and three technical skills on desktop and mobile.
- Provide a working light and dark theme switch. The additional feature is a trail that lets visitors inspect and retrace their route through the linked notes.
- Use OpenAI Codex for implementation, iteration and troubleshooting. Test the page in a browser and record what changed as a result.
- Prepare a short submission summary and a screenshot of the Codex prompt, result and device date and time. Keep account details and unrelated information out of the repository.

## Work ahead

1. **Discovery.** Gabriel chose a connected profile that can grow into a digital garden.
2. **Concept.** The same Memex reveals printed paper in light mode and internal circuitry in dark mode.
3. **Design system.** Chakra Petch for headings, Geist for reading and IBM Plex Mono for metadata.
4. **Physical interaction.** The Astro site and the prototype share the same turn, spread and shuffle. The profile and memories remain readable as HTML.
5. **Build and verify.** The static build and Playwright checks run locally. Hosting and assignment submission remain open.
