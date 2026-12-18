# Memex visual system

Version 0.2 · [Open the interactive reference board](reference-board.html) · [Discovery record](docs/discovery/01-positioning.md)

## The same object under two kinds of light

The Memex is a pocket-sized instrument for following connections between memories. In daylight the reader sees printed ink, cut paper and registration marks. In darkness the same sheet reveals the electrical paths beneath the ink. Keep the silhouette, type scale, scroll position, controls and current trail step stable across the switch.

The board establishes the visual language. The [physical card study](card-study.html) tests it on a layered Blender mesh in Three.js.

## Visual references

| Study | What to carry into the card |
| --- | --- |
| 01 · Human imprint | A single-color halftone gives a human face the texture of printed data. The study uses an original anonymous figure. A photograph of Gabriel would need to be supplied separately. |
| 02 · Archival paper | Give the sheet an exposed edge. Use registration marks where details actually line up, such as the connection between a link and a trace. |
| 03 · Circuit film | Run fine parallel paths along a bend in translucent polymer. A path ends at a real control or indicator. |
| 04 · Synthetic skies | Keep the glow of early digital landscapes at the perimeter of the object. Leave a quiet field beneath the text. |

The [reel study](docs/design/reel-study.md) explains the timing references. The [Memex study](docs/design/memex.md) describes the historical reference and the proposed illustrations for individual projects.

## Semantic colors

The board, study and Astro site share [tokens.css](src/styles/tokens.css). Set `data-theme` on the document root. Components read the same custom properties in both modes. The first visit opens in light mode to establish the printed surface. The board remembers an explicit choice locally when storage is available.

| CSS property | Light | Dark | Use |
| --- | --- | --- | --- |
| `--paper` | `#F6F5EF` | `#080F22` | Main surface |
| `--sheet` | `#FFFEF9` | `#0D1932` | Labels over images and selected theme |
| `--ink` | `#171919` | `#F5F8FF` | Headings, reading text and icons |
| `--secondary` | `#575951` | `#C2CFE6` | Supporting text and metadata |
| `--accent` | `#183DE1` | `#94B6FF` | Active section, link emphasis and focus |
| `--action` | `#183DE1` | `#E3FC54` | Primary actions and current trail step |
| `--on-action` | `#FFFFFF` | `#0A142A` | Text and icons on a filled action |
| `--trace` | `#97B4FB` | `#578CFF` | Decorative optical highlights |
| `--rule` | `#C6C7BF` | `#495E80` | Hairlines and separators |
| `--track` | `#E6E6DF` | `#1B2B4A` | Switch recess and secondary hover |
| `--signal` | `#E3FC54` | `#E3FC54` | Selection highlight with dark ink |

Use only the reading colors for text on paper. Reserve saturated lime for a small area. Each memory may change its illustration, but its controls retain their assigned colors.

The dark images use separate SVG filters. Study 01 maps the density of the blue halftone to a darker scan with bright facial highlights. Study 02 maps paper luminance to deep blues so the cut edges and pale traces remain distinct. A fine outline separates study labels and controls from both bright and dark image areas.

## Typography and spacing

**Chakra Petch 600** sets the name and headings. **Geist** carries the reading text and controls. **IBM Plex Mono** labels the instrument. The **Aa** menu on the reference board still offers alternatives for comparison. Its preview preference is independent of the card.

| Study | Display weight | Reading face | Design intent |
| --- | --- | --- | --- |
| Geist | 540 | Geist | Baseline with compact, neutral headings |
| Space Grotesk | 570 | Space Grotesk | Geometric lettering with distinctive details for a research instrument |
| Chakra Petch | 600 | Geist | Clipped corners echo printed circuitry and early digital hardware |
| Source Serif 4 | 520 | Source Serif 4 | An editorial voice for archival notes and long-form reading |

- **Geist** stays on the wordmark and interface controls during comparisons. Set body text at 16 px with 1.5–1.65 line height. Aim for 44 characters per line inside a note.
- **IBM Plex Mono** at weight 500 identifies study numbers, dates and technical labels. Use uppercase sparingly at 11–12 px with extra tracking. Keep sentences in mixed case.
- Work in multiples of 4 px. Use 8 px between related controls, 12 px between images, 16 px around labels and 24–32 px inside larger specimens. Corners are nearly square, with a 3 px radius for most controls.
- The board uses a three-column gallery above 800 px and a two-by-two gallery below it. The specimen grid becomes one column on small screens. The card stacks its content at 760 px and below.

## Component behavior

| Component | Light | Dark | Interaction |
| --- | --- | --- | --- |
| Theme switch | White selection over an ash track | Raised navy selection and an ice-blue icon | A named radio group. Arrow keys move between choices. |
| Study viewer | Paper and printed dots | Blue scan with visible circuit paths | Open from a tile. Arrow keys change study. Escape closes the dialog and returns focus. |
| Primary button | White on cobalt | Midnight on signal lime | Hover reverses the ink and paper colors. Keep the action label visible. |
| Secondary button | Carbon outline treatment | Frost with slate border | A tonal fill appears on hover. Buttons keep the same bounds in both modes. |
| Skill selector | Cobalt fill on selection | Lime fill on selection | One pressed button at a time updates an example project summary. |
| Trail | Cobalt dots, current step ringed | Blue dots, current step ringed in lime | Current position is announced with its title. The board uses three example steps. |
| Project note | Dark title and cobalt disclosure mark | Light title and ice-blue disclosure mark | Native disclosure opens inline. The plus changes to a minus. |
| Swatch | Day palette | Night palette | Copies the currently displayed hex code and announces the result. |

### Drafting grid

At the top of the page, a [32px grid](src/components/DraftGrid.astro) with registration marks every 128px fades into the paper behind the card. It uses the theme accent and scrolls away with the header.

### Profile work index

The card summarizes the profile. The [work index](src/components/WorkIndex.astro) below it pairs each role with a numbered line drawing, dates and one outcome. On desktop the company list stays on the left. On smaller screens a horizontal strip follows the active role. A ring marks the current entry in both themes. The drawings gain contrast as they enter the viewport and appear immediately with reduced motion.

Center the [company mark](src/assets/companies/) over the drawing. Fade the lines behind the logo and keep its colors at full strength. Niv uses a black symbol on paper and a white symbol on navy. The heading identifies each company, so the illustration and logo stay out of the accessibility tree.

Repeat that pairing on both sides of the company card. Crop the drawing to a square beside the text on desktop and in the stack. On phones, show the full drawing in a wide strip above the title. Keep the logo centered at either aspect ratio.

Keep **Back to card** visible while reading. Following a story link opens a memory. Scrolling and jumping between companies leave the memory trail unchanged. See [the profile session](docs/discovery/02-profile.md).

### Project and contact links

Keep [GitHub and email](src/components/ProjectLinks.astro) available on every memory. The round email button stays fixed in the lower-right corner. On narrow screens the footer leaves space for it beside the location. Use cobalt on paper and lime on navy. Hover or keyboard focus reveals “Contact now” to the left of the envelope. A single tap opens the visitor’s email app.

### Gradient ASCII

The [React Bits horizon](https://reactbits.dev/backgrounds/gradient-ascii) uses the same Plex face as the card metadata. In light mode, cobalt glyphs fade into the paper. Dark mode uses blue light with lime at the edges. The field ends at the landing footer, where **Work Index** leads into the timeline. It scrolls away with the card and dims while the stack is open. The renderer caps its resolution at 1.8 million pixels and its animation at about 30 fps. Reduced motion keeps the field still. A printed dot grid covers first paint and browsers without WebGL.

### Mobile profile

At 760px and below, the theme controls show the sun and moon icons with 44px touch targets. Keep their Light and Dark labels available to screen readers.

The [skill row](src/lib/skill-rail.ts) extends to the edges of the card. Let the neighboring pills peek into view and snap the selected pill to the center on swipe. The row loops in either direction. Keep only one copy of each link in the tab order and accessibility tree. Swiping this row leaves the 3D stack still.

In the open 3D stack, each horizontal drag moves the sheets with the finger. The nearest sheet rises and updates the preview. Release snaps the sheet to the center. Place the controls 24px below the scaled spread and the preview below the controls so its length never moves the buttons.

### Motion and access

Use 180 ms for control feedback. Keep the printed traces beside the memory trail and leave the artwork clear on both sides of the card. Keep text still during material changes. Honor reduced motion with an immediate state change. Preserve an explicit focus outline and native keyboard behavior. Keep the reading surface and all controls usable independently of the 3D renderer.

## Working files

The Astro site uses [Tailwind theme mappings](src/styles/global.css) and [card styles](src/styles/card.css). Its [theme picker](src/components/ThemePicker.tsx) and [memory trail](src/components/Trail.tsx) use Base UI.

Edit [component styles](docs/design/board/system.css), [board layout](docs/design/board/board.css), [markup](docs/design/board/template.html) and [example interactions](docs/design/board/board.ts). The browser artifact includes all five font families, their licenses and [the reference artwork](docs/design/board/assets/studies.webp).

Rebuild from the repository root with Node.js 24 after running `npm ci`.

```sh
node docs/design/board/build.ts
```

Open `reference-board.html` directly. Check both themes, small screens, keyboard navigation and one copied color after changing a token.
