# Lite Icons — Figma plugin

Search the 1,253 Lite Icons and insert them into Figma or FigJam: pick a style (Stroke, Solid, Twotone), a size and
a color, then click an icon (or drag it onto the canvas). Clicking inserts into the selected frame, next to the
selection, or in the middle of the view. Each icon arrives as editable vectors named like `Heart / Solid`.

The plugin loads the icons from the live website (`https://liteicons.vercel.app/data/…`), so it always matches the
site and stays small. It works once the site with `/data/icons.json` is live on `main`.

## Files

| File | What it is |
| --- | --- |
| `manifest.json` | Plugin settings (name, network access to liteicons.vercel.app). `id` is filled in when publishing. |
| `code.js` | Runs inside Figma: places the SVG the panel sends, and handles drag-and-drop. |
| `ui.html` | The panel: search, style, size, color, grid. Plain HTML, no build step. |
| `assets/icon.png`, `assets/cover.png` | Community listing images (128 × 128 and 1920 × 1080). Rebuild with `npx tsx scripts/build-plugin-assets.ts`. |
| `assets/carousel/` | 7 carousel slides (1920 × 1080) for the listing, in order. Rebuild with `node scripts/build-plugin-carousel.mjs . figma-plugin/assets/carousel`. |

## Try it in Figma (Desktop app)

1. Get this folder on your computer: on GitHub, **Code → Download ZIP** (or clone the repo) and unzip it.
2. In the Figma **Desktop app**, open any design file.
3. Menu **Plugins → Development → Import plugin from manifest…** and choose `figma-plugin/manifest.json`.
4. Run it from **Plugins → Development → Lite Icons**.

## Publish to Figma Community

1. In Figma Desktop: **Plugins → Development → Manage plugins in development**, find **Lite Icons**, then
   **⋯ → Publish**. If Figma asks for a plugin ID, create one with **Plugins → Development → New plugin…**, copy the
   `id` from the manifest it generates into `figma-plugin/manifest.json` (replacing `REPLACE_WITH_PLUGIN_ID`),
   import again and publish. Commit the real `id` so later updates go to the same listing.
2. Fill in the listing:
   - **Name:** Lite Icons
   - **Tagline:** 1,253 free icons in Stroke, Solid and Twotone. Search and insert in one click.
   - **Description:**
     > Lite Icons is a free icon set drawn on a 24px grid: 1,253 icons in three styles (Stroke, Solid and Twotone)
     > across 34 categories. Search by name or keyword, pick a style, size and color, then click or drag an icon onto
     > your canvas. Icons arrive as clean, editable vectors.
     >
     > Free for personal and commercial use with credit under the Lite Icons License:
     > https://liteicons.vercel.app/license — browse the full set at https://liteicons.vercel.app
   - **Tags:** icons, icon set, svg, ui, stroke, solid, twotone, free
   - **Icon:** `assets/icon.png` · **Cover:** `assets/cover.png` · **Carousel:** `assets/carousel/carousel-01…07.png`, in order
   - **Support contact:** https://liteicons.vercel.app (or an email address you want to show publicly)
   - **Network access:** the reason is already in the manifest (loads the icon library from liteicons.vercel.app).
3. Submit for review. Figma reviews new Community plugins before they appear (usually a few days).

## Updating

Change `ui.html` or `code.js`, test with **Import plugin from manifest**, then **Publish → Publish new version**.
New icons on the website show up in the plugin without republishing.
