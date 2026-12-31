# Lite Icons — Figma plugin

Search the 1,293 Lite Icons and insert them into Figma or FigJam: pick a style (Stroke, Solid, Twotone) and a
category, click an icon to select it (the detail bar shows its code name, such as `HeartStrokeIcon`, with Copy name),
then press **Insert**, double-click it or drag it onto the canvas. The size and color are in the footer; color
**Auto** inserts the Lite text color. Inserting places the icon in the selected frame, next to the selection, or in
the middle of the view, as editable vectors named like `Heart / Solid`.

As on the site, all icons come in sections by category, everything from A to Z. A category or a search is one list, and a
search puts the best matches first.

The window (360 × 640) follows the design in the Lite Icons Figma file (page Plugin, `Plugin / Design`): Lite tokens,
Lite Sans, floating scroll bars, Light and Dark with the Figma theme.

The plugin loads the icons from the live website (`https://liteicons.vercel.app/data/…`), so it always matches the
site and stays small. It works once the site with `/data/icons.json` is live on `main`.

## Files

| File | What it is |
| --- | --- |
| `manifest.json` | Plugin settings (name, network access to liteicons.vercel.app). `id` is filled in when publishing. |
| `code.js` | Runs inside Figma: places the SVG the panel sends, and handles drag-and-drop. |
| `src/ui.html` | The panel's source: search, style, category, grid, detail bar, size, color, Insert. Edit this one. |
| `src/parts.ts`, `src/select.ts` | The Lite dropdown (same as in the Lite plugins) and the floating scroll bars for the panel. |
| `ui.html` | The panel Figma loads, built from `src/ui.html` by `npm run plugin:build` (Lite tokens, Lite Sans, `src/select.ts`, `src/lib/scroll-bars.ts`, the logo and UI icons inlined, since the panel can't load them). Never edit it by hand; a unit test fails when it is out of date. |
| `assets/icon.png`, `assets/cover.png` | Community listing images (128 × 128 and 1920 × 1080): the Lite mark, and the cover exported from `Plugin / Carousel` in the Lite Icons Figma file. |
| `assets/carousel/` | 7 carousel slides (1920 × 1080) for the listing, in order, exported from `Plugin / Carousel` in the Lite Icons Figma file. |

## Try it in Figma (Desktop app)

1. Get this folder on your computer: on GitHub, **Code → Download ZIP** (or clone the repo) and unzip it.
2. In the Figma **Desktop app**, open any design file.
3. Menu **Plugins → Development → Import plugin from manifest…** and choose `figma-plugin/manifest.json`.
4. Run it from **Plugins → Development → Lite Icons**.

## Publish to Figma Community

1. In Figma Desktop: **Plugins → Development → Manage plugins in development**, find **Lite Icons**, then
   **⋯ → Publish**. The plugin ID is `1709631631139769940` (already in `manifest.json`); keep it so every update
   goes to the same Community listing. Don't move or rename the local plugin folder while publishing: Figma
   remembers where the imported manifest lives.
2. Fill in the listing:
   - **Name:** Lite Icons
   - **Tagline:** 1,293 free icons in Stroke, Solid and Twotone. Search and insert in one click.
   - **Description:**
     > Lite Icons is a free icon set drawn on a 24px grid: 1,293 icons in three styles (Stroke, Solid and Twotone)
     > across 34 categories. Search by name or keyword, pick a style, size and color, then click or drag an icon onto
     > your canvas. Icons arrive as clean, editable vectors.
     >
     > Free for personal and commercial use with credit under the Lite Icons License:
     > https://liteicons.vercel.app/legal/license — browse the full set at https://liteicons.vercel.app
   - **Tags:** icons, icon set, svg, ui, stroke, solid, twotone, free
   - **Icon:** `assets/icon.png` · **Cover:** `assets/cover.png` · **Carousel:** `assets/carousel/carousel-01…07.png`, in order
   - **Support contact:** https://liteicons.vercel.app (or an email address you want to show publicly)
   - **Network access:** the reason is already in the manifest (loads the icon library from liteicons.vercel.app).
3. Submit for review. Figma reviews new Community plugins before they appear (usually a few days).

## Updating

Change `src/ui.html` (then `npm run plugin:build`) or `code.js`, test with **Import plugin from manifest**, then
**Publish → Publish new version**.
New icons on the website show up in the plugin without republishing.
