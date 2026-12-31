# Development

Lite Icons has a single author, Rahman HP. The repository is public to read, not open source (see
[LICENSE](LICENSE)); nothing is merged without the author's review. The icons themselves are free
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

Vercel builds a preview of `dev` only when the message of the last commit of a push contains `[preview]` (`ignoreCommand` in
`vercel.json`); `staging` and `main` always build. The site is a static export (`out/`), so redirects live in `vercel.json` and
`npm start` serves `out/`. Why: [docs/VERCEL-LIMITS.md](docs/VERCEL-LIMITS.md).

Develop, fix and test only on `dev`; a `[preview]` push is where changes get checked. `staging` is
updated only by `checkpoint` and `main` only by `deploy`, each after Rahman's go-ahead. Fixes to
a feature that has not reached production go into the pending release, not a separate patch version.

## Setup

```bash
nvm use        # Node 24
npm install
npm run dev    # http://localhost:3000
```

## Adding or changing icons

Icons are designed in Figma (Rahman HP › ⤷ Lite Icons) and exported into `icons/`:

1. Export the `All Categories` frame as SVG with layer names included.
2. If icons were added or moved, update `scripts/figma-offsets.txt` (one line per component set).
3. Run `npm run icons:extract -- <export.svg> scripts/figma-offsets.txt`.
4. Run `npm run native:build` (the Swift files are committed), then `npm test`, and review the diff in `icons/`.
5. If names or search tags changed in the Figma *Icon List*, update `icons/tags.json` (class name → tags;
   the icon's own name is left out). `npm test` checks every icon has tags.

The 40 icons added in 0.0.3 (Agent to Wind Turbine, see `CHANGELOG.md`) were drawn in code and are not in the Figma file yet.
`icons:extract` replaces the whole `icons/` folder, so add them to Figma before you run it, or they are lost.

Rules for icon artwork: 24×24 frame, outlined shapes, primary color `#0E0E0E`, Twotone secondary
`#D1D1D1`, and white only for cut-outs.

## Before pushing

```bash
npm run lint && npm run typecheck && npm test
npm run build && npx playwright test <file>   # only the e2e specs the change touches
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

`release`, `checkpoint` and `deploy` are separate: `release` only bumps the versions and commits
`chore(release): X.Y.Z` on `dev`; `checkpoint` ships `dev` to `staging` for the full tests and Rahman's review;
`deploy` ships `staging` to production. Run `release` once, only after Rahman confirms `dev` is bug-free and says to
release, and `deploy` only after he approves `staging`, on the same day as `release`. Follow [docs/RELEASE-CHECKLIST.md](docs/RELEASE-CHECKLIST.md).

```bash
node deploy.js build
node deploy.js push "fix:/feat:/feat!: commit message"
node deploy.js release ["fix:/feat:/feat!: commit message"] [target-version]
node deploy.js checkpoint ["fix:/feat:/feat!: commit message"]
node deploy.js deploy ["fix:/feat:/feat!: commit message"]
node deploy.js preview [target-version]
```

- `CHANGELOG.md` and the Changelog page (`src/content/pages/changelog.mdx`) are written by hand (user-facing language, same
  style as earlier entries) before `release`; `.versionrc.js` skips the generated changelog.
- **Always run `preview` before `release`.** `scripts/prebump.js` decides the next full version, and
  `commit-and-tag-version` always uses what it prints: its output **replaces** any `--release-as` flag. To force a
  version, pass a full version or a bump level (handed to `prebump.js` as `RELEASE_AS`):

  ```bash
  node deploy.js preview 0.0.1
  node deploy.js release "chore: release 0.0.1" 0.0.1
  ```

- `release` bumps every version together (`.versionrc.js`): `package.json`, `package-lock.json`, the seven
  `packages/*/package.json` and `src/lib/site.ts`, where `scripts/version-file.js` also sets `releaseDate` to today
  in Asia/Jakarta. `releaseDate` is the day of the push to `main`; if `deploy` runs on another day, fix it first.
- `checkpoint` merges `dev` into `staging` and pushes it: CI runs the full e2e suite there. Fix any error on `dev` and
  run `checkpoint` again. Once CI is green, Rahman reviews `staging`.
- `deploy` runs only after his OK: it merges the pushed `staging` into `main` with a merge commit and pushes it, so
  only what was tested and reviewed ships; the push to `main` triggers Vercel. `main` content always equals `dev` right after a deploy. It then checks
  the Vercel CLI login (`vercel whoami`) and runs `vercel --yes`; that step is optional, because the push already
  deploys.
- Tags come from CI: cloud sessions can't push tags, so `release` pushes only `dev`, and after `deploy` pushes
  `main` the "Tag releases" workflow (`.github/workflows/tag.yml`) tags every `chore(release): X.Y.Z` commit
  since the newest tag as `vX.Y.Z`. It then gives every tag without one a GitHub Release, with that version's notes from the site's changelog (`scripts/release-notes.js`). If it fails or a tag is missing, the cloud session re-runs it
  (`gh api -X POST repos/rahmanhp/liteicons/actions/workflows/tag.yml/dispatches -f ref=main`); tags are never
  made by hand. To move a tag after a version reset, see [Reset version](#reset-version).
- After the deploy, publish the npm packages (see [npm packages](#npm-packages-packages)) and the native ones (see
  [Native packages](#native-packages-native)).

### History

The 0.0.x releases of Dec 1–4, 2026 (the first site, the Figma plugin, framework packages, Next.js 16) were
folded into one re-released **0.0.0** with the revamp on Lite (Lite tokens and components, `/icons`, MDX docs,
Changelog, no `/stats`). Their tags `v0.0.1` and `v0.0.2` still exist on GitHub.

## Troubleshooting

**`deploy` fails halfway.** `staging` is already pushed and nothing needs cleaning up; go back to `dev` and re-run
`deploy`.

**Version came out wrong.** `prebump.js` output always wins, so `--release-as` passed straight to
`commit-and-tag-version` has no effect. Check `node deploy.js preview`, then pass the target with
`node deploy.js release "..." X.X.X`.

**E2E tests fail locally with "Executable doesn't exist".** Run `npx playwright install chromium`, or point to an
installed Chromium: `PLAYWRIGHT_CHROMIUM_PATH=/path/to/chrome npm run test:e2e`.

**npm publish fails with 403 "temporarily suspended".** npm locked the account after security changes; it blocks
token publishing too. Wait, or ask npm Support (Account), then run the publish workflow again — it skips
versions already on npm.

## Reset version

Runs in a cloud session, only when Rahman asks for it. Cloud sessions can't push, delete or create tags (the GitHub
API refuses tag writes too), so the "Tag releases" workflow moves the tag with its `retag` input:

```bash
npm version 0.0.0 --no-git-tag-version        # only if package.json is not 0.0.0 already
# rewrite the CHANGELOG 0.0.0 entry by hand and commit it, then:
git commit --allow-empty -m "chore(release): 0.0.0"
git push origin dev
npm run checkpoint   # wait for green CI on staging and Rahman's OK, then:
npm run deploy
gh api -X POST repos/rahmanhp/liteicons/actions/workflows/tag.yml/dispatches -f ref=main -f "inputs[retag]=0.0.0"
```

`retag` moves `v0.0.0` in place to the newest `chore(release): 0.0.0` commit (never delete a tag first: that turns its
GitHub Release into a draft, which only Rahman can publish again); without it the old tag
stays on the old release commit. Tags of versions above 0.0.0 (`v0.0.1`, `v0.0.2`) are not removed by it, so the
next releases skip those numbers or the old tags are retagged the same way. The release commit must come after
any change to `.github/workflows/`: GitHub refuses (403) a workflow token that tags a commit whose workflow files
differ from `dev`, so after such a change make the empty release commit again and re-run `retag`.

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
- Publishing uses npm Trusted Publishing (OIDC) only: every package lists GitHub Actions · `rahmanhp/liteicons` ·
  `publish-npm.yml` as its trusted publisher (publish and dist-tag allowed), and its Publishing access is "disallow
  bypass 2fa tokens". There is no npm token and no `NPM_TOKEN` secret (removed 18 Dec 2026). A brand-new package can
  only get a trusted publisher once it exists on npm: for its first publish, Rahman creates a short-lived granular token
  and saves it as the `NPM_TOKEN` secret, the Publish step gets `NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}` for that one
  run, then the trusted publisher is added and the token, the secret and the env line are removed. npm may hold a
  brand-new package as staged: Rahman approves it in npmjs.com → Staged Packages (2FA). The repository is
  public, so npm adds a provenance statement and checks that `repository.url` in every `packages/*/package.json` is this
  repo. The workflow stamps the license and those links after the build (`scripts/stamp-packages.js`).
- To publish an older release, dispatch from `dev` with that release as the source (`-f 'inputs[source]=<tag or commit>'`),
  always oldest first: each publish takes the `latest` dist-tag.
- npm never accepts the same version twice: bump `version` in every `package.json` under `packages/` before publishing again.

## Native packages (`native/`)

| Package | Where | For |
| ------- | ----- | --- |
| `LiteDSIcons` | `Package.swift` (repo root), `native/apple` | SwiftUI, UIKit, AppKit |
| `io.github.rahmanhp:liteds-icons` | `native/android/icons` | Jetpack Compose |
| `LiteDS.Icons` | `native/windows/LiteDS.Icons` | WinUI 3 |

- `npm run native:build` turns `icons/` into Swift, Kotlin and C# (`scripts/build-native.ts`). These platforms have no
  SVG masks, so `scripts/native-icons.ts` cuts the masks out of the shapes with Paper.js; a unit test compares every
  icon with its SVG. The Swift files are committed because Swift Package Manager reads the repository; the Kotlin and
  C# files are built where they are needed.
- The version is the one in `package.json`: Gradle and MSBuild read it, and Swift uses the release tag.
- The Android library is built with older versions of Kotlin and Compose on purpose: apps need at least the versions a
  library is built with. Raise them only for a reason.
- `native.yml` compiles and tests all three when their code or the icons change. The cloud sandbox can run the Swift
  data tests, the Android tests and the Windows compile on Linux; SwiftUI, UIKit, AppKit and WinUI drawing only run in
  that workflow.
- Publish after the deploy: Actions → **Publish native packages** on `main`, *Dry run* first. Maven Central needs the
  four secrets of the `release` environment; NuGet uses Trusted Publishing. Swift has no publish step: it is out as soon
  as the release tag exists.

## Figma plugin (`figma-plugin/`)

- `manifest.json`, `code.js` and the panel, `ui.html`, built from `src/ui.html` by `npm run plugin:build`
  (`scripts/build-plugin-ui.tsx` inlines the Lite tokens, Lite Sans, the Lite select and scroll bars, the logo and the UI icons; a unit test fails when
  `ui.html` is stale). It fetches `/data/icons.json` and `/data/<style>.json` from https://liteicons.vercel.app, so
  publish it only after those are live on `main`.
- Test and publish steps are in `figma-plugin/README.md`.
