# Memex visual system

Version 0.1 · [Open the interactive reference board](reference-board.html) · [Discovery record](docs/discovery/01-positioning.md)

## The same object under two kinds of light

The Memex is a pocket-sized instrument for following connections between memories. In daylight the reader sees printed ink, cut paper and registration marks. In darkness the same sheet reveals the electrical paths beneath the ink. Keep the silhouette, type scale, scroll position, controls and current trail step stable across the switch.

The board establishes the visual language. The card model, camera, gestures, materials in Three.js and navigation history belong to later prototypes.

## Visual references

| Study | What to carry into the card |
| --- | --- |
| 01 · Human imprint | A single-color halftone gives a human face the texture of printed data. The study uses an original anonymous figure. A photograph of Gabriel would need to be supplied separately. |
| 02 · Archival paper | Give the sheet an exposed edge. Use registration marks where details actually line up, such as the connection between a link and a trace. |
| 03 · Circuit film | Run fine parallel paths along a bend in translucent polymer. A path ends at a real control or indicator. |
| 04 · Synthetic skies | Keep the glow of early digital landscapes at the perimeter of the object. Leave a quiet field beneath the text. |

The [reel study](docs/design/reel-study.md) explains the timing references. The [Memex study](docs/design/memex.md) describes the historical reference and the proposed illustrations for individual projects.

## Semantic colors

The source of truth is [system.css](docs/design/board/system.css). Set `data-theme` on the document root. Components read the same custom properties in both modes. The first visit opens in light mode to establish the printed surface. The board remembers an explicit choice locally when storage is available.

| CSS property | Light | Dark | Use |
| --- | --- | --- | --- |
| `--paper` | `#F6F5EF` | `#080F22` | Main surface |
| `--sheet` | `#FFFEF9` | `#101C37` | Labels over images and selected theme |
| `--ink` | `#171919` | `#F0F5FF` | Headings, reading text and icons |
| `--secondary` | `#575951` | `#AEBFDA` | Supporting text and metadata |
| `--accent` | `#183DE1` | `#94B6FF` | Active section, link emphasis and focus |
| `--action` | `#183DE1` | `#E3FC54` | Primary actions and current trail step |
| `--on-action` | `#FFFFFF` | `#0A142A` | Text and icons on a filled action |
| `--trace` | `#97B4FB` | `#578CFF` | Decorative optical highlights |
| `--rule` | `#C6C7BF` | `#354765` | Hairlines and separators |
| `--track` | `#E6E6DF` | `#1B2B4A` | Switch recess and secondary hover |
| `--signal` | `#E3FC54` | `#E3FC54` | Selection highlight with dark ink |

Use only the reading colors for text on paper. Reserve saturated lime for a small area. Each memory may change its illustration, but its controls retain their assigned colors.

## Typography and spacing

- **Geist** carries the name, headings, action labels and paragraphs. Use weight 540 with tight tracking for display type, 400 for reading text, and 550 for buttons. Set body text at 16 px with 1.5–1.65 line height. Aim for 44 characters per line inside a note.
- **IBM Plex Mono** at weight 500 identifies study numbers, dates and technical labels. Use uppercase sparingly at 11–12 px with extra tracking. Keep sentences in mixed case.
- Work in multiples of 4 px. Use 8 px between related controls, 12 px between images, 16 px around labels and 24–32 px inside larger specimens. Corners are nearly square, with a 3 px radius for most controls.
- The board uses a three-column gallery above 800 px and a two-by-two gallery below it. The specimen grid becomes one column on small screens. The finished card will need its own layout tests.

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

### Motion and access

Use 180 ms for control feedback. Reveal the circuit layer over about 450 ms. Keep text still during material changes. Honor reduced motion with an immediate state change. Preserve an explicit focus outline and native keyboard behavior. Keep the reading surface and all controls usable independently of the future 3D renderer.

## Working files

Edit [component styles](docs/design/board/system.css), [board layout](docs/design/board/board.css), [markup](docs/design/board/template.html) and [example interactions](docs/design/board/board.js). The browser artifact includes both fonts, their licenses and [the reference artwork](docs/design/board/assets/studies.webp).

Rebuild from the repository root with Node.js. No package installation or web server is required.

```sh
node docs/design/board/build.mjs
```

Open `reference-board.html` directly. Check both themes, small screens, keyboard navigation and one copied color after changing a token.
