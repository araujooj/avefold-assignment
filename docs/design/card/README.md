# Physical card study 03

Open [card-study.html](../../../card-study.html) directly in a browser. Follow **Domain-driven design** and then **built Niv** to collect three memories.

- Drag the illustration or top strip gently to tilt the card. Keep dragging horizontally to turn the pack in your hand. Pause near 230 CSS pixels on desktop or 155 on a phone to inspect the edges. Release past 100 pixels to finish the spread. **View stack** performs the same turn.
- Hover over a sheet or use the left and right arrow keys to lift it. Swipe horizontally on a phone or use the preview arrows. Click a sheet or choose **Bring to front**. Escape returns to the card you were reading. Home and End select the oldest sheet and the front sheet. Enter confirms the selection.
- **Memory trail** retraces an earlier visit. **View stack** reorders existing sheets. The two counts can differ after a promotion, as described in [ADR 0005](../../decisions/0005-stack-and-trail.md).

This is a standalone prototype. It uses the anonymous study portrait and the existing Markdown drafts. The height adapts to each note while the width and controls stay consistent. At phone widths the portrait sits above the name and the notes use the full reading width.

## How it works

- [plate.py](plate.py) builds a beveled blank in Blender with one chamfered corner. It exports indexed triangles to [plate.json](plate.json).
- [renderer.js](../../../src/lib/stack/renderer.js) keeps one Three.js group for every occurrence in the stack. Each holds the paper, conductive film and backing. A perspective camera projects the front group to the screen. The HTML text and links follow its world matrix with the vertical coordinate flipped for CSS.
- [print.js](../../../src/lib/stack/print.js) draws the reverse of each memory on a canvas. Repeated visits share the same texture. Theme changes and changes between portrait and landscape invalidate the cache.
- [interaction.js](interaction.js) connects the drag, links, visit history and card order. [overview.js](../../../src/lib/stack/overview.js) drives the turn, selection and return in the existing scene. Three.js raycasting identifies the sheet under the pointer. Keyboard controls use the same ordering. Reduced motion skips the movement. Without WebGL, a list of buttons replaces the spread.
- [motion.js](../../../src/lib/stack/motion.js) coordinates the slide, ink bands, contour parallax and loading indicator. The loader waits for the embedded image, fonts and initial render. It stays hidden on fast loads and releases after 3.5 seconds even if an asset stalls.
- [build.mjs](build.mjs) reads the curated [content](../../../content/index.md) at build time and packages the notes, local assets, license notices and scripts into one HTML file. Only repository-authored Markdown belongs in this build.

## Rebuild

From this directory with Node.js and npm, run `npm ci` followed by `npm run build`. If changing geometry, run `npm run model` with Blender on the path before building. The existing mesh can be reused without installing Blender.

## Review checks

Check the light and dark surfaces on desktop and phone. Follow Profile → VectorVest → Connected writing → Niv → VectorVest. Return to the first VectorVest entry from the trail, then use Back to reach Profile. Check that the page still works when WebGL is unavailable.

Early testing caught a canvas extending 16 pixels beyond the mobile viewport and stepped corners from the initial bevel. Clipping the canvas at the page boundary and specifying a circular bevel profile resolved those issues.

For a shuffle check, open the stack after Profile → VectorVest → Connected writing → Niv → VectorVest. Select the first VectorVest. Verify that the deck contains five sheets, the trail contains six visits, and Back restores the original order. Repeat with a leftward drag, with reduced motion and with WebGL disabled.

## Motion references

Gabriel’s physical demonstration shows a compact pack from the side and a single sheet sliding out and returning on top. The study turns around the vertical axis through 90 degrees, then opens the backs toward the reader. A selection lifts by more than a full card height relative to its neighbors before it crosses their slots. The stack closes around the same sheet. The source video stays outside the build.

I inspected the downloaded Annnimate starter pack. Its stacking cards example uses a pinned scroll timeline. This study uses the same idea of receding layers on an explicit navigation action. The hover index suggested lifting a preview and the gooey preloader suggested merging dots while real resources load. The ASCII overlay suggested keeping a disturbance local to the picture. Here, separate horizontal bands briefly shift over the image.

The study implements those interactions with the Web Animations API, CSS, SVG and the existing Three.js scene. It contains no copied starter-pack code, video assets or GSAP dependencies. The full-screen contour lines are original SVG paths.
