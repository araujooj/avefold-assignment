# An index card that remembers your path

Concept study · 18 December 2026 · [Discovery session 01](../discovery/01-positioning.md)

## Reference

In sections 6 and 7 of [As We May Think](https://www.w3.org/History/1945/vbush/vbush-all.shtml), Vannevar Bush describes linking records into trails. Patterns of dots in fields at the bottom of a page identify related items. A reader can follow a trail, branch off, or give a copy to a friend.

The [Centre for Computing History](https://www.computinghistory.org.uk/det/43808/Vannevar-Bush-publishes-his-ideas-for-MEMEX-a-proto-hypertext-system-and-forerunner-to-the-World-Wide-Web/) interprets the name as *memory* and *index*. Bush gives no expansion in the essay. Use “Memory Index” as a possible design reference only.

## Direction chosen in discovery

Keep the Memex recognizable throughout the visit. Give each memory a distinct visual character. Reserve immersive scenes for later projects where entering the scene would help explain the work.

The card combines electronic paper, a research prototype and archival markings. See the [two reel studies](reel-study.md) for the proposed optical layer and motion.

### Proposed visual rules

Keep the silhouette, type hierarchy and positions of the theme switch and trail controls stable at each screen size. Preserve the reader’s chosen light or dark mode across memories. The trail shows each memory once, ordered by last visit.

Give each story a small illustration in the same area of the card. Try one continuous line that changes meaning with the story.

| Memory | What the line draws | Connection to the work |
| --- | --- | --- |
| VectorVest | Two routes marked Web and Mobile meet in one repository | Gabriel helped bring both apps into a shared codebase. |
| Niv | A branching set of links grows from a single Markdown file | A local note can become part of a connected collection. |
| bundleIQ | A corridor recedes toward a company profile | Attendees walked through the 3D onboarding experience. |

As an early test, compare all three cards side by side in grayscale at phone width. The illustrations should distinguish the projects even with animation off. Keep the illustration separate from the trail dots so a drawing never looks like a navigation control.

## Proposed interaction

The profile is the first sheet. Gabriel’s name, role and three linked skills are readable before the first interaction. A thin translucent strip along the lower edge carries a single lit dot beside the word **Profile**.

1. Select **Domain-driven design**. A second sheet slides into the foreground. The first remains visible as a narrow edge. A second dot lights up beside **VectorVest**.
2. Follow **built Niv** in the VectorVest note. A third dot appears beside **Niv**. Open Niv directly from the profile instead and there are only two dots. The path belongs to the reader.
3. Select **Trail** to see the visited titles in stack order. Choose a title to return to its latest visit. Keep **Back** and **Profile** available even when the trail grows long.

The dots are a visual cue. Named HTML links carry the interaction for keyboard, touch and screen reader users. With reduced motion, update the sheet and dots immediately. With a long trail, show the current title and a count on the card, with the full list available through **Trail**.

## Proposed material and light

Try warm paper with a visible cut edge, a translucent film laminated along one side and fine printed traces that connect the links to the strip. In daylight, the marks look like ink. In darkness, the same film lights from within. Keep the text surface still while reading.

The cyberpunk influence comes from visible circuitry embedded in an everyday object. The transhumanist idea is that the object remembers the path while the reader decides which connection matters.

## A place for the mental gym

Use Gabriel’s real engineering questions as links between notes. For instance, the question “Why did I have to move my writing at all?” leads into the decision to rebuild Niv around local files. A reader can stop to consider the problem or continue straight to the reasoning.

Keep the mental gym as a writing principle for now. [ADR 0004](../decisions/0004-exploration-trail.md) establishes the retraceable trail for the first release. Bookmarks, export and sharing come later.
