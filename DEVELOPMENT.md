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

- **0.0.0** is the first full release: the website with bundle, packages page and private stats, plus the npm
  packages `lite-icons` and `lite-icons-react`. **0.0.1** adds the Figma plugin (after Figma's review), the
  Figma Community file and npm packages for Vue, Svelte, Astro, React Native and Angular. Each later release bumps the version.
- When releasing a new version, update together: `version` in `package.json`, `src/lib/site.ts`,
  `packages/*/package.json`, the `CHANGELOG.md` entry and the Docs changelog.
- `releaseDate` in `src/lib/site.ts` is the date of the **latest push to `main`**, in Asia/Jakarta time. Update it,
  and the "last updated" date in `CHANGELOG.md`, in the commit that is pushed to `main`.

## Private stats (`/stats`)

- Counts are stored in Upstash Redis (Vercel → Storage → `liteicons-stats`), which sets `KV_REST_API_URL` and
  `KV_REST_API_TOKEN`. Keys are prefixed with the Vercel environment, so preview numbers never mix with production.
- `/stats` and `/api/stats` use HTTP Basic Auth with `STATS_PASSWORD` (Vercel env, Sensitive). Any user name works.
  Without `STATS_PASSWORD` both return 404.
- Events, validation and the Redis layout are documented in `src/lib/stats-events.ts` and `src/lib/stats-server.ts`.

## npm packages (`packages/*`)

Seven packages, all generated from `icons/`: `lite-icons` (core) and `lite-icons-react` in
`scripts/build-package.ts`; `lite-icons-vue`, `-react-native`, `-svelte`, `-astro` and `-angular` in
`scripts/build-frameworks.ts`. Angular is compiled with `ngc` in partial mode (Angular 21.2, which matches the
repository's TypeScript 5.9); Svelte and Astro ship their component source files. Unit tests build every package,
render it and type-check it (`tests/unit/package.test.ts`, `tests/unit/frameworks.test.ts`).


- `npm run package:build` generates every `dist` folder from `icons/` (ESM, CommonJS, types, `icons.json`);
  `npm run package:pack` shows what would be published. Unit tests build them all, render, require(), type-check and
  check tree-shaking.
- Publish from GitHub: Actions → **Publish npm packages** → Run workflow. Leave *Dry run* on to check first, then
  run it again with *Dry run* off. It publishes every package listed in `PACKAGES` in the workflow, core first.
- A new package's first publish uses the `NPM_TOKEN` secret, because a trusted publisher can only be added once the
  package exists. Add the trusted publisher on npmjs.com right after that first publish.
- No token: publishing uses npm **Trusted Publishing**. On npmjs.com, each package has a trusted publisher set to
  GitHub Actions, `rahmanhp/lite-icons`, workflow `publish-npm.yml`. The repository is private, so packages are
  published without provenance.
- npm never accepts the same version twice: bump `version` in every `package.json` under `packages/` before publishing again.

## Figma plugin (`figma-plugin/`)

- Plain files, no build: `manifest.json`, `code.js`, `ui.html`. It fetches `/data/icons.json` and
  `/data/<style>.json` from https://liteicons.vercel.app, so publish it only after those are live on `main`.
- Test and publish steps are in `figma-plugin/README.md`.
