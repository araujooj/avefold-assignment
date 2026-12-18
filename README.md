# Memex · Gabriel Araujo Rudy

A portfolio built around a stack of linked memories. Start with a skill on the profile, follow a connection and turn the pack to inspect earlier cards. **Memory trail** lists each card once and returns you to your last visit to that card. **View stack** lets you bring a card back to the front while keeping the other cards in place.

## Run locally

Use Node.js 24 and npm. From the repository root, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Astro. The site needs no account, API key or Blender installation. The [standalone study](card-study.html) and [reference board](reference-board.html) also open directly from disk.

## Verify the production build

```sh
npm run check
npm run build:studies
npm run build
npm test
```

The TypeScript study builders regenerate the two standalone HTML files. Playwright uses installed Google Chrome and serves the built site on port 4322. The tests cover static reading, internal and external links, 3D selection, repeated visits, theme persistence, keyboard focus, touch interaction and delayed or unavailable WebGL. Use `npm run preview` for a manual review. A static host can serve `dist/` at the domain root.

## Edit the portfolio

- Edit [content/index.md](content/index.md) to change the profile. The first paragraph holds the role and city. The second is the short bio. Add three or more skill links with compact labels and Markdown titles for the full names. On mobile, swipe the row in either direction to loop through them.
- Add memories as Markdown files in [content](content/) with one heading and an introductory paragraph. Assign a stable card code, label and illustration in [catalog.ts](src/lib/catalog.ts). Only trusted project content belongs here. The build checks local Markdown links.
- For a company, link the memory from the work table in [content/index.md](content/index.md). Use the memory filename without the extension as the key in [figures.ts](src/lib/figures.ts) and the filename for its [logo](src/assets/companies/). The index, card and stack share these assets.
- Change the palette in [tokens.css](src/styles/tokens.css). The page, board and physical study share these values. [DESIGN.md](DESIGN.md) explains their use.
- See the [project journal](docs/README.md) for discovery notes and decisions, including [the Astro architecture](docs/decisions/0006-astro-and-base-ui.md) and [the Blender workflow](docs/design/card/README.md).

## Background

The site and standalone study share [Gradient ASCII](src/lib/gradient-ascii.ts), adapted from the [React Bits TypeScript and CSS component](https://reactbits.dev/backgrounds/gradient-ascii) by David Haz. See the [included license](public/react-bits-license.txt). Adjust the palette and motion in `settingsForTheme` and the edge fade in [GradientASCII.css](src/components/GradientASCII.css).
