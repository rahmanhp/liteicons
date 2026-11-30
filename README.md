# Lite Icons

1,254 icons in three styles — Solid, Stroke and Twotone — drawn on a 24px grid.
Live at **[liteicons.vercel.app](https://liteicons.vercel.app)**.

## Features

- Search across names and categories (`/` or `⌘K` to focus)
- 34 categories, switchable styles, size (16–48px) and color
- Copy as SVG or as a React component, download SVG or a 512px PNG
- Keyboard navigation in the grid (arrow keys, `Esc` to close details)
- Shareable URLs (`?q=heart&style=solid&icon=heart`) and light/dark themes

## Pages

`/` icon browser · `/icons/<slug>` one page per icon · `/docs` · `/license` · `/terms` · `/privacy`

## Development

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm run lint && npm run typecheck && npm test   # see TESTING.md
npm run test:e2e                                # needs a build
```

`predev`/`prebuild` run `scripts/build-data.ts`, which generates `public/data/*.json`,
`public/svg/**` and `src/generated/ui-icons.ts` from `icons/`. Those outputs are not committed.

## Icons source

`icons/<style>/<slug>.svg` and `icons/manifest.json` are the source of truth. They are
extracted from the **RHP Icons** page in Figma:

1. Export the `All Categories` frame as SVG (layer names included).
2. Run `npm run icons:extract -- <export.svg> scripts/figma-offsets.txt`.

`scripts/figma-offsets.txt` holds each variant's position inside the frame (one line per
component set). Regenerate it if icons are added or moved in Figma. White shapes in the
source are cut-outs; the extractor converts them to SVG masks so icons work in any color.

## Branches

| Branch    | Purpose                   | Deploys to                         |
| --------- | ------------------------- | ---------------------------------- |
| `dev`     | Day-to-day integration    | Vercel preview                     |
| `staging` | Release candidate         | Vercel preview                     |
| `main`    | Production                | https://liteicons.vercel.app       |

Flow: feature branch → `dev` → `staging` → `main`.

## More

- [TESTING.md](TESTING.md) — test layers and commands
- [CONTRIBUTING.md](CONTRIBUTING.md) — branches, icon workflow, PR checklist
- [CHANGELOG.md](CHANGELOG.md)
- [docs/SEO.md](docs/SEO.md) — SEO setup and Google Search Console steps
- [docs/REVIEW-CHECKLIST.md](docs/REVIEW-CHECKLIST.md) — review list from design to deploy
- License: [MIT](LICENSE)
