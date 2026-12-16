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

Develop, fix and test only on `dev`; a push to `dev` only creates a Vercel preview, which is where changes get
checked. `staging` and `main` are updated only by `deploy`, once Rahman confirms `dev` is bug-free and says to
release. Fixes to a feature that has not reached production go into the pending release, not a separate patch
version.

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

In the cloud sandbox, run e2e with the preinstalled browser:
`PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium npm run test:e2e`.

## Commits

Conventional Commits, checked by commitlint in a husky `commit-msg` hook (`npm install` sets it up). Commits are
authored by `rahmanhp`, with no Claude attribution trailers. The type decides the next version:

| Type | Bump | Use for |
| ---- | ---- | ------- |
| `fix:` | patch | Bug fixes users notice |
| `feat:` | minor | New features users notice |
| `feat!:` or a `BREAKING CHANGE:` footer | major | Big changes, such as a redesign |
| `chore:`, `ci:`, `docs:`, `test:`, `refactor:`, `style:` | patch | Internal work |

While Lite Icons is in 0.0.x, pass the target version to `release` (see below) instead of relying on the type.

## Release and deploy

`release` and `deploy` are separate: `release` only bumps the versions and commits
`chore(release): X.Y.Z` on `dev`; `deploy` only syncs
branches and ships to production. Run `release` once, then `deploy` on the same day, only after Rahman confirms
`dev` is bug-free and says to release. Follow [docs/RELEASE-CHECKLIST.md](docs/RELEASE-CHECKLIST.md).

```bash
node deploy.js build
node deploy.js push "fix:/feat:/feat!: commit message"
node deploy.js release ["fix:/feat:/feat!: commit message"] [target-version]
node deploy.js checkpoint ["fix:/feat:/feat!: commit message"]
node deploy.js deploy ["fix:/feat:/feat!: commit message"]
node deploy.js preview [target-version]
```

- `CHANGELOG.md` and the Docs changelog (`src/app/docs/page.tsx`) are written by hand (user-facing language, same
  style as earlier entries) before `release`; `.versionrc.js` skips the generated changelog.
- **Always run `preview` before `release`.** `scripts/prebump.js` decides the next full version, and
  `commit-and-tag-version` always uses what it prints: its output **replaces** any `--release-as` flag. To force a
  version, pass a full version or a bump level (handed to `prebump.js` as `RELEASE_AS`):

  ```bash
  node deploy.js preview 0.0.2
  node deploy.js release "chore: release 0.0.2" 0.0.2
  ```

- `release` bumps every version together (`.versionrc.js`): `package.json`, `package-lock.json`, the seven
  `packages/*/package.json` and `src/lib/site.ts`, where `scripts/version-file.js` also sets `releaseDate` to today
  in Asia/Jakarta. `releaseDate` is the day of the push to `main`; if `deploy` runs on another day, fix it first.
- `deploy` runs `checkpoint` (`dev` → `staging`), then merges `staging` into `main` with a merge commit and pushes
  it; the push to `main` triggers Vercel. `main` content always equals `dev` right after a deploy. It then checks
  the Vercel CLI login (`vercel whoami`) and runs `vercel --yes`; that step is optional, because the push already
  deploys.
- Tags come from CI: cloud sessions can't push tags, so `release` pushes only `dev`, and after `deploy` pushes
  `main` the "Tag releases" workflow (`.github/workflows/tag.yml`) tags every `chore(release): X.Y.Z` commit
  since the newest tag as `vX.Y.Z`. If it fails or a tag is missing, the cloud session re-runs it
  (`gh api -X POST repos/rahmanhp/liteicons/actions/workflows/tag.yml/dispatches -f ref=main`); tags are never
  made by hand. 0.0.0 and 0.0.1 predate the `chore(release):` commits, so the workflow tags them from a fixed list.
- After the deploy, publish the npm packages (see [npm packages](#npm-packages-packages)).

### History

- **0.0.0** (Dec 1, 2026): first full release — the website with bundle, packages page and private stats, plus
  `@liteds/icons` and `@liteds/icons-react`.
- **0.0.1** (Dec 3, 2026): Figma plugin (in review at Figma), Figma Community file, and npm packages for Vue,
  Svelte, Astro, React Native and Angular.
- **0.0.2** (Dec 4, 2026): Next.js 16 and Vitest 5 (security), the full-screen mobile menu and the Docs "On this
  page" navigation. npm packages not published (the npm account is suspended).

## Troubleshooting

**`deploy` fails at `git checkout main` or later.** `dev` and `staging` are already pushed and nothing needs
cleaning up; re-run `deploy`.

**Version came out wrong.** `prebump.js` output always wins, so `--release-as` passed straight to
`commit-and-tag-version` has no effect. Check `node deploy.js preview`, then pass the target with
`node deploy.js release "..." X.X.X`.

**E2E tests fail locally with "Executable doesn't exist".** Run `npx playwright install chromium`, or point to an
installed Chromium: `PLAYWRIGHT_CHROMIUM_PATH=/path/to/chrome npm run test:e2e`.

**npm publish fails with 403 "temporarily suspended".** npm locked the account after security changes; it blocks
token publishing too. Wait, or ask npm Support (Account), then run the publish workflow again — it skips
versions already on npm.

## Private stats (`/stats`)

- Counts are stored in Upstash Redis (Vercel → Storage → `lite-designsystem`, renamed from `liteicons-stats`),
  which sets `KV_REST_API_URL` and `KV_REST_API_TOKEN`. The database is shared with other projects, so every key
  starts with the project's name and then the Vercel environment (`liteicons:production:…`,
  `liteicons:preview:…`): preview numbers never mix with production, and other projects use their own prefix.
- Until 0.0.2 the prefix was `li:`. After the 0.1.0 deploy the cloud session renames the five kept production keys
  (`daily`, `icons`, `styles`, `all`, `misses`) from `li:production:` to `liteicons:production:` through the
  Upstash REST API, with a token Rahman saves as a network secret in the session (never pasted in chat).
- `/stats` and `/api/stats` use HTTP Basic Auth with `STATS_PASSWORD` (Vercel env, Sensitive). Any user name works.
  Without `STATS_PASSWORD` both return 404.
- Events, validation and the Redis layout are documented in `src/lib/stats-events.ts` and `src/lib/stats-server.ts`.

## npm packages (`packages/*`)

Seven packages, all generated from `icons/`: `@liteds/icons` (core) and `@liteds/icons-react` in
`scripts/build-package.ts`; `@liteds/icons-vue`, `-react-native`, `-svelte`, `-astro` and `-angular` in
`scripts/build-frameworks.ts`. Angular is compiled with `ngc` in partial mode (Angular 21.2, which matches the
repository's TypeScript 5.9); Svelte and Astro ship their component source files. Unit tests build every package,
render it and type-check it (`tests/unit/package.test.ts`, `tests/unit/frameworks.test.ts`).

The packages moved from `lite-icons*` to the `@liteds` scope on 16 Dec 2026 (folders `packages/icons*`). Until the
0.0.0 release they are prereleases `0.0.0-next.N` with `publishConfig.tag` `next`, published from `dev` like the
`@liteds/*` packages of Lite; the workflow publishes with each package's own tag. The old `lite-icons` and
`lite-icons-react` on npm are deprecated in favour of the new names. From 0.0.0 on, `release` moves the package
versions with the site again (`.versionrc.js`) and publishing goes back to `main` after the deploy.


- `npm run package:build` generates every `dist` folder from `icons/` (ESM, CommonJS, types, `icons.json`);
  `npm run package:pack` shows what would be published. Unit tests build them all, render, require(), type-check and
  check tree-shaking.
- Publish from GitHub: Actions → **Publish npm packages** → Run workflow. Leave *Dry run* on to check first, then
  run it again with *Dry run* off. It publishes every package listed in `PACKAGES` in the workflow, core first.
- A new package's first publish uses the `NPM_TOKEN` secret, because a trusted publisher can only be added once the
  package exists. Add the trusted publisher on npmjs.com right after that first publish.
- No token: publishing uses npm **Trusted Publishing**. On npmjs.com, each package has a trusted publisher set to
  GitHub Actions, `rahmanhp/liteicons` (repository `liteicons`), workflow `publish-npm.yml`. The repository is private, so packages are
  published without provenance.
- npm never accepts the same version twice: bump `version` in every `package.json` under `packages/` before publishing again.

## Figma plugin (`figma-plugin/`)

- Plain files, no build: `manifest.json`, `code.js`, `ui.html`. It fetches `/data/icons.json` and
  `/data/<style>.json` from https://liteicons.vercel.app, so publish it only after those are live on `main`.
- Test and publish steps are in `figma-plugin/README.md`.
