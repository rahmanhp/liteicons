# Figma Community file

Builds the **Lite Icons (Community)** Figma file: every icon as a component set with a `Style` variant
(Stroke, Solid, Twotone), grouped by category, with real cut-outs (no white shapes).

1. `python3 scripts/figma-community/sheets.py . <out> 160` writes one SVG sheet per category from
   `public/data/*.json` (run `npm run icons:data` first). Each icon/style is a group named `slug__style`; mask
   cut-outs become plain black shapes in a `cut` group, and `@meta|…` / `@sheet|…` rectangles carry the name, tags
   and category.
2. Upload the sheets to the Icons page with the Figma MCP `upload_assets` tool (SVGs import as editable vectors).
3. Run `convert.js` once per sheet (in order) through `use_figma`: it subtracts the cut-outs, flattens each style
   into one vector, combines the three styles as variants and adds a labelled card to the category grid.
4. Check: export each style as a grid and compare it with the website rendering (every icon should match within
   anti-aliasing). In the first build three Solid icons needed hand fixes: Books and Paint Bucket (each base
   shape subtracted separately) and Tape Measure (kept as a live boolean because flattening filled the ring).
