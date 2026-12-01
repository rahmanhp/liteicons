# Development

Lite Icons is a closed-source project with a single author, Rahman HP. The repository is private and
every change comes from the author; outside contributions are not accepted. The icons themselves are free
to use, with credit, under the Lite Icons License (see [LICENSE](LICENSE)); the website source code is not
licensed for reuse.

## Branches

```
dev ──▶ staging ──▶ main
```

| Branch    | Purpose                | Deploys to |
| --------- | ---------------------- | ---------- |
| `dev`     | Integration            | https://liteicons-dev.vercel.app (preview) |
| `staging` | Release candidate      | https://liteicons-staging.vercel.app (preview) |
| `main`    | Production             | https://liteicons.vercel.app |

Each finished task is committed and pushed to `dev`. Once a whole batch of tasks is done and checked on the
`dev` preview, `dev` is pushed to `staging` as the release candidate; `staging` is not updated after every
task. CI must pass on `staging` before it is promoted to `main`.

## Setup

```bash
nvm use        # Node 22
npm install
npm run dev    # http://localhost:3000
```

## Adding or changing icons

Icons are designed in Figma (Rahman HP › ⤷ Lite Icons) and exported into `icons/`:

1. Export the `All Categories` frame as SVG with layer names included.
2. If icons were added or moved, update `scripts/figma-offsets.txt` (one line per component set).
3. Run `npm run icons:extract -- <export.svg> scripts/figma-offsets.txt`.
4. Run `npm test` and review the diff in `icons/`.
5. If names or search tags changed in the Figma *Icon List*, update `icons/tags.json` (class name → tags;
   the icon's own name is left out). `npm test` checks every icon has tags.

Rules for icon artwork: 24×24 frame, outlined shapes, primary color `#0E0E0E`, Twotone secondary
`#D1D1D1`, and white only for cut-outs.

## Before pushing

```bash
npm run lint && npm run typecheck && npm test
npm run build && npm run test:e2e
```

Write commit messages in the imperative ("Add icon page metadata"), one change per commit.

## Version and release date

- The version stays **0.0.0** until every planned objective is in (bundle, front-end packages, Figma plugin,
  private stats). New features are added under 0.0.0 in `CHANGELOG.md` and the Docs changelog.
- `releaseDate` in `src/lib/site.ts` is the date of the **latest push to `main`**, in Asia/Jakarta time. Update it,
  and the "last updated" date in `CHANGELOG.md`, in the commit that is pushed to `main`.

## Private stats (`/stats`)

- Counts are stored in Upstash Redis (Vercel → Storage → `liteicons-stats`), which sets `KV_REST_API_URL` and
  `KV_REST_API_TOKEN`. Keys are prefixed with the Vercel environment, so preview numbers never mix with production.
- `/stats` and `/api/stats` use HTTP Basic Auth with `STATS_PASSWORD` (Vercel env, Sensitive). Any user name works.
  Without `STATS_PASSWORD` both return 404.
- Events, validation and the Redis layout are documented in `src/lib/stats-events.ts` and `src/lib/stats-server.ts`.

## npm package (`packages/lite-icons`)

- `npm run package:build` generates `packages/lite-icons/dist` from `icons/` (ESM, CommonJS, types, `icons.json`);
  `npm run package:pack` shows what would be published. Unit tests build it, render icons, require() it,
  type-check it and check tree-shaking.
- Publish from GitHub: Actions → **Publish npm package** → Run workflow. Leave *Dry run* on to check first, then
  run it again with *Dry run* off. It needs the `NPM_TOKEN` secret.
- npm never accepts the same version twice: after the first publish, bump `version` in
  `packages/lite-icons/package.json` before publishing again.

## Figma plugin (`figma-plugin/`)

- Plain files, no build: `manifest.json`, `code.js`, `ui.html`. It fetches `/data/icons.json` and
  `/data/<style>.json` from https://liteicons.vercel.app, so publish it only after those are live on `main`.
- Test and publish steps are in `figma-plugin/README.md`.
