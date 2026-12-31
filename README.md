# Lite Icons

Free lightweight icons for everyone: 1,253 icons in three styles — Solid, Stroke and Twotone — drawn
on a 24px grid. By Rahman HP; the icons are free to use, with credit, under the Lite Icons License.
Live at **[liteicons.vercel.app](https://liteicons.vercel.app)**.

## Features

- Search across names, categories and search tags (`/` or `⌘K` to focus)
- 34 categories, switchable styles, size (16–48px) and color
- Copy as SVG or as a React component, download SVG or a 512px PNG
- Keyboard navigation in the grid (arrow keys, `Esc` to close details)
- Shareable URLs (`?q=heart&style=solid&icon=heart`) and light/dark themes
- **Download all**: every icon as SVG + 512px PNG in one ZIP, in a white or a black version
- **npm packages**: [`@liteds/icons`](packages/icons/README.md) (JavaScript, any framework),
  [`@liteds/icons-react`](packages/icons-react/README.md), [`@liteds/icons-vue`](packages/icons-vue/README.md),
  [`@liteds/icons-svelte`](packages/icons-svelte/README.md), [`@liteds/icons-astro`](packages/icons-astro/README.md),
  [`@liteds/icons-react-native`](packages/icons-react-native/README.md) and
  [`@liteds/icons-angular`](packages/icons-angular/README.md)
- **Native packages**: [Swift](native/apple/README.md) (SwiftUI, UIKit, AppKit), [Android](native/android/icons/README.md)
  (Jetpack Compose) and [Windows](native/windows/LiteDS.Icons/README.md) (WinUI 3)
- **Figma file** on [Figma Community](https://www.figma.com/community/file/1709892085085750842/lite-icons): every icon as
  a component with a Style variant
- **Figma plugin** ([`figma-plugin/`](figma-plugin/README.md)), on [Figma Community](https://www.figma.com/community/plugin/1709631631139769940) from 0.0.1: search and insert icons in Figma
- **Bundle**: add icons one by one (own style and color each) and download them as one ZIP
- A page per icon with the icon in real use, code for every platform and a prompt for AI agents
- Built on Lite (`@liteds/css`, `@liteds/react`, `@liteds/fonts`): Lite tokens and fonts, Light and Dark, search with `⌘K`

## Pages

`/` home · `/icons` icon browser · `/icons/<slug>` one page per icon · `/get-started` · `/setup/<platform>` · `/download` ·
`/tools` · `/resources` · `/support` · `/legal`. The full map is in [docs/LITE-ICONS.md](docs/LITE-ICONS.md).

## Development

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm run lint && npm run typecheck && npm test   # see TESTING.md
npm run test:e2e                                # needs a build
```

`predev`/`prebuild` run `scripts/build-data.ts`, which generates `public/data/*.json`,
`public/svg/**` and `src/generated/ui-icons.ts` from `icons/`. `prebuild` also runs
`scripts/build-downloads.ts`, which builds the two "Download all" ZIPs in `public/downloads/`
(about a minute the first time, then cached in `.next/cache`). Those outputs are not committed.

## Icons source

`icons/<style>/<slug>.svg`, `icons/manifest.json` and `icons/tags.json` (search tags) are the source of
truth. They come from the **⤷ Lite Icons** page in Figma (Rahman HP): icons from the *Version 0.0.0*
section, tags from the *Icon List 0.0.0* table. Icons are extracted like this:

1. Export the `All Categories` frame as SVG (layer names included).
2. Run `npm run icons:extract -- <export.svg> scripts/figma-offsets.txt`.

`scripts/figma-offsets.txt` holds each variant's position inside the frame (one line per
component set). Regenerate it if icons are added or moved in Figma. White shapes in the
source are cut-outs; the extractor converts them to SVG masks so icons work in any color.

## Branches

| Branch    | Purpose                   | Deploys to                         |
| --------- | ------------------------- | ---------------------------------- |
| `dev`     | Day-to-day integration    | Vercel preview, only with `[preview]` in the commit message |
| `staging` | Release candidate         | https://liteicons-staging.vercel.app (preview) |
| `main`    | Production                | https://liteicons.vercel.app       |

Flow: `dev` → `staging` → `main`. Work happens on `dev`; at release `npm run checkpoint` updates
`staging` (full tests, then Rahman's review) and `npm run deploy` ships it to `main` (see [DEVELOPMENT.md](DEVELOPMENT.md)).

## More

- [TESTING.md](TESTING.md) — test layers and commands
- [DEVELOPMENT.md](DEVELOPMENT.md) — branches, icon workflow, checks, commits, release and deploy
- [PRD.md](PRD.md) — product requirements · [NOTES.md](NOTES.md) / [CLAUDE.md](CLAUDE.md) — working notes
- [CHANGELOG.md](CHANGELOG.md) · [SECURITY.md](SECURITY.md) · [CONTRIBUTING.md](CONTRIBUTING.md)
- [docs/LITE-ICONS.md](docs/LITE-ICONS.md) — decisions and site map · [docs/VERCEL-LIMITS.md](docs/VERCEL-LIMITS.md)
- [docs/SEO.md](docs/SEO.md) — SEO setup and Google Search Console steps
- [docs/RELEASE-CHECKLIST.md](docs/RELEASE-CHECKLIST.md) — release checklist for the next version (past ones in `docs/history/`)

## Feedback

[Request an icon](https://github.com/rahmanhp/liteicons/issues/new?template=icon-request.yml), or [open an issue](https://github.com/rahmanhp/liteicons/issues/new/choose)
to report a bug or make a suggestion. Questions and ideas go to [Discussions](https://github.com/rahmanhp/liteicons/discussions).
Security problems go to a [private report](SECURITY.md). Before you send code, read [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[Lite Icons License](LICENSE), © Rahman HP. Free for personal and commercial use, credit required, no reselling. The
website code is public to read, not to reuse. Fonts keep [their own licenses](THIRD_PARTY_NOTICES.md).
