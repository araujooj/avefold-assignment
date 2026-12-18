# Discovery session 01 — Positioning

18 December 2026 · In progress

## 01. What should a reviewer remember about Gabriel?

Gabriel wants to come across as a multidisciplinary engineer with a particular interest in design and creative development. His professional title is **Senior Full-Stack Engineer**. The part of his work he most wants to make visible is how he thinks about software architecture.

In recent months, Gabriel has spent more time shaping systems and making architectural decisions. Domain-driven design is his preferred approach. He wants to preserve the reasoning behind decisions through discovery conversations, documentation and architecture decision records (ADRs).

Organizing knowledge is central to his work. Gabriel built [Niv](https://niv.md), a collaborative second brain, and uses it to manage his own knowledge. This gives the portfolio a personal starting point. The project’s own documentation should demonstrate the same practice.

## Design implications to explore

- Let a visitor understand Gabriel’s role and three skills at a glance.
- Give a curious visitor a way to follow one skill to a project and a decision Gabriel made there.
- Keep a full career history available as source material. A short, personal account of one decision might be enough for the first release.
- Use the physical card to help visitors understand where they are as they follow a connection.

## 02. What prompted the move to local files?

When you rebuilt Niv around plain Markdown files on disk, what did you want to do with your own notes that the original web app made difficult?

Gabriel started keeping a journal and linking notes around 2021. Connected writing appealed to him because it resembles the way he thinks. One idea leads to another, and the links help explain what each idea means.

At VectorVest he applied the same practice to engineering. He put domain concepts and architecture decision records in a shared collection of notes and used Quartz to publish them. Teammates could read the result, but writing together was difficult. He wanted them to be present in the same note while a decision was taking shape.

In 2025 he built the first version of Niv as a web app using tools he already knew. Then he tried moving his own writing into it. Even as the person who built the app, he found migration painful. He wanted to open the folder he already had and keep writing.

That experience led to a desktop app built around ordinary Markdown files. Three things should be easy for someone working in that folder.

- **Sync** edits across devices without a manual Git workflow.
- **Collaborate** with someone else in the same note as the writing happens.
- **Publish** a connected collection of notes without packaging files or maintaining a separate website.

Ownership extends to the tools people use. Gabriel used to paste notes into chat to get help connecting and organizing ideas. An agent with permission to work in the same folder can now write those connections directly into the files. People can keep their existing tools, context and subscriptions. They can also keep using the files independently of Niv.

Gabriel uses this workflow for Niv’s own documentation and Niv Academy, where he writes about building second brains and working with AI agents.

## 03. How far should a visitor be able to follow a connection?

After reading why Niv uses local Markdown, should a visitor be able to follow a link straight to the earlier VectorVest story, or should each project note stand alone within the profile card?

Gabriel chose a connected profile that can grow into a digital garden. Visitors should be able to move directly from one idea to a related one. The first view stays compact, with the card itself modeled in Blender and rendered in Three.js.

Start with linked Markdown files. In the long term, Gabriel would like to manage the collection directly from Niv as a CMS. The first release can stand on its own.

Recorded in [ADR 0002](../decisions/0002-connected-markdown.md) and [ADR 0003](../decisions/0003-3d-profile-card.md).

## 04. What happens to the physical card when a visitor follows a link?

Gabriel wants the familiarity of an index card and the precision of an engineered object. His reference is Vannevar Bush’s Memex, scaled down to something a person could hold. Leave the desk, metal and ceramic out of the visual direction. Explore cyberpunk and transhumanism through the idea of extending human memory.

Gabriel calls deliberate thinking a “mental gym.” He draws an analogy with setting aside time to exercise when work involves little physical activity. As AI takes on more intellectual tasks, he wants to keep practicing judgment by questioning answers, writing with intent and explaining connections in his own words. This is his personal motivation for connected writing.

The [Memex concept study](../design/memex.md) proposes a physical transition. The exact mechanism remains open.

## 05. Whose trail is it?

Gabriel chose both roles. He writes the connections between notes. Each reader builds a trail by exploring them and can retrace it in the first release. Bookmarking individual notes, exporting and sharing come later. See [ADR 0004](../decisions/0004-exploration-trail.md).

Each company should have its own story about what was happening at the time, the work Gabriel did and the evidence a visitor can examine. The [experience notes](../profile.md) map possible evidence to specific claims.

## 06. What changes when a visitor moves between companies?

Gabriel chose the adaptive Memex. The instrument keeps its identity while each memory has its own feel. More immersive scenes may suit particular projects in a future release. See the [design study](../design/memex.md) for proposed examples.

## 07. What does the Memex look like before anyone touches it?

Gabriel chose transhumanist electronic paper and an experimental research prototype, with details from archival technology. He cited cyberpunk retrofuturism, *Dune* and *2001: A Space Odyssey*. He added two references for movement and material, a Decentraland reel by @whoissubnet and a 2000s montage by @mr.mcdone.

The [reel study](../design/reel-study.md) separates observed frames from suggested design rules. The palette and motion remain proposals.

## 08. Which material dominates when the card is at rest?

Gabriel chose two states of the same physical object. The light theme shows a printed archival surface. Switching to dark reveals the internal circuitry beneath it. Keep the geometry, alignment and controls in place as the surface changes.

The [interactive reference board](../../reference-board.html) and [design system](../../DESIGN.md) document the palette and components.

## 09. Which type pairing fits the instrument?

Gabriel chose Chakra Petch with Geist. The card uses the first for titles and the second for prose and controls. IBM Plex Mono remains on technical labels.

## 10. What should it feel like to open a memory?

Gabriel chose the hybrid movement. A new sheet slides in while its illustration settles in horizontal bands like electronic ink. Earlier sheets stay beneath it. A sideways drag or **View stack** turns the instrument over to reveal a spread of individual memories. Hovering or focusing a memory raises it for inspection. Selecting a card brings it forward in a single return movement.

The [physical study](../../card-study.html) uses the motion patterns described in [the card study notes](../design/card/README.md). [ADR 0005](../decisions/0005-stack-and-trail.md) describes how selecting an older card differs from retracing a visit.

## 11. How should the stack move in the hand?

Gabriel demonstrated rotating a real pack to inspect its edges, pulling a card free and slipping it back onto the front. Study 03 keeps the cards in one Three.js scene for that entire gesture. The sideways drag controls the turn directly. The point to review is whether the edge-on pause and the lift give a reader enough time to follow the chosen card through the shuffle.

## 12. What changed after trying the stack?

Gabriel found that a quick drag made the turn too fast to follow. Study 04 keeps the tilt under direct control and gives the turn a fixed duration. He also requested thicker cards and one sheet per memory. After seeing repeated rows in the trail, Gabriel asked for a single source of truth. The trail and stack now show the same unique memories, and browser history retains each visit. The profile now uses Gabriel’s own portrait in both lighting states.
