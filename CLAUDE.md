# Lite Icons — Claude Code guide

@NOTES.md

@RULES.md

The notes above are the shared project instructions (language, tone, workflow, review priorities, release
commands). In **Claude Code**, edit files in the repo directly; the "Code Delivery Format" section (Before/After
blocks, never full files) applies to chat sessions on claude.ai only. Everything else applies here too — reply in
Bahasa Indonesia (aku-kamu), and confirm the approach with Rahman before changing code.

Product requirements: [PRD.md](PRD.md). Developer guide (setup, scripts, release, deploy, npm, troubleshooting):
[DEVELOPMENT.md](DEVELOPMENT.md). Tests and manual QA: [TESTING.md](TESTING.md). Release checklist, SEO notes and
archived notes: [docs/](docs).

## Working rules

- Cloud sessions are the single source of truth: development, releases, deploys and tags happen only here. Rahman
  clones the repo by hand, on his own, only when he knows no development is planned for a while; that clone is
  documentation, never something to rely on or sync with. Never hand Rahman commands to run on a local machine, and
  work around anything the sandbox can't do.
- Git tags are always handled in the cloud: the "Tag releases" workflow (`.github/workflows/tag.yml`, same as
  Calcsss) tags each release after `deploy`; if it fails or a tag is missing, re-run it from the session
  (`gh api -X POST repos/rahmanhp/liteicons/actions/workflows/tag.yml/dispatches -f ref=main`). Never ask Rahman
  to create, move or delete a tag.
- Develop, fix and test only on `dev`. Vercel previews `dev` (https://liteicons-dev.vercel.app) only when the last commit message
  of the push contains `[preview]` ([docs/VERCEL-LIMITS.md](docs/VERCEL-LIMITS.md)); use it when changes need a check there.
- The site follows Lite (`rahmanhp/lite`) and its
  [WEBSITE-STANDARD.md](https://github.com/rahmanhp/lite/blob/dev/docs/WEBSITE-STANDARD.md); what is Lite Icons' own is in
  [docs/LITE-ICONS.md](docs/LITE-ICONS.md): read that first. It is a static export: redirects go in `vercel.json`, never in
  `next.config.ts`. Pages have short addresses, never `/docs/...`; a new one needs an entry in `src/content/nav.ts` and a folder
  in `src/app/(docs)/`. Every visible string lives in `src/content/`.
- Release only after Rahman confirms `dev` is bug-free and explicitly says to release; then `release` once and
  `npm run checkpoint` (`dev` → `staging`, runs the full e2e suite). Fix errors on `dev` and run `checkpoint` again
  until `staging` is green, then Rahman reviews `staging`; run `npm run deploy` (`staging` → `main`) only after his OK.
  Never push to `staging` or `main` before those go-aheads.
- Fixes to a feature that has not reached production go into the pending release, not a separate patch version.
- `CHANGELOG.md` (plus its highlight in `src/content/whats-new.ts`) and the Changelog page (`src/content/pages/changelog.mdx`) are written by hand (user-facing language, same
  style as earlier entries) before running `release`; `.versionrc.js` skips the generated changelog.
- Before calling work done: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and the e2e specs
  the change touches, then check the change in the browser at desktop (1440), the header breakpoint (1080 and 1079), tablet (768) and
  mobile (375), in light and dark. In this cloud sandbox, run e2e with
  `PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium`.
- A new flow or route gets an e2e test in `tests/e2e/`. Accessibility issues found by axe are fixed, not
  silenced, unless Rahman says otherwise.
- After a push with `[preview]`, wait for the Vercel preview to be Ready and check the change there before reporting the work as done.
- E2e runs in GitHub Actions (`ci.yml`): the smoke set (`@smoke`) on a push to `dev`, the full suite on a push to
  `staging`. In the sandbox run only the specs a change touches; wait for the CI run to be green after a push. When
  Actions can't run, see RULES.md. Bundle commits into one push when no preview is needed right away.
- Figma website snapshots are made once per major version, not every release: before releasing the next major
  (1.0.0, 2.0.0 …), snapshot production as it is, the last release of the current major (e.g. the last 0.x, then
  the last 1.x such as 1.2.8), in the "Lite Icons" file (page Application). The next major usually brings a redesign.
- Figma files: remove nodes only by explicit IDs, never by position or area. Temporary work goes on a page named
  "__claude-temp (boleh dihapus)", deleted afterwards.

## Commit authorship

- Every commit is authored by Rahman (`rahmanhp`). A SessionStart hook in `.claude/settings.json` sets the repo's
  `user.name` / `user.email` at the start of each session; never commit as Claude.
- Do not add `Co-Authored-By`, `Claude-Session` or any other Claude attribution trailer to commit messages or PR
  descriptions.
- Commit messages follow Conventional Commits (`fix:`, `feat:`, `chore:` …), checked by commitlint.

## Release tooling gotchas

- `scripts/prebump.js` decides the version and its output always replaces `--release-as` in
  commit-and-tag-version. Commits since the last tag set the bump (`fix` → patch, `feat` → minor, `!` /
  `BREAKING CHANGE:` → major). To force a version, use `node deploy.js release "msg" <x.y.z|major|minor|patch>`.
  While Lite Icons is in 0.0.x, pass the target version explicitly (for example `0.0.1`).
- `release` bumps every version together through `.versionrc.js`: `package.json`, the lockfile, the seven
  `packages/*/package.json` and `src/lib/site.ts` (`version`, and `releaseDate` set to today in Asia/Jakarta).
  `releaseDate` must equal the day of the push to `main`; fix it if `deploy` runs on another day.
- `npm run deploy` merges `staging` into `main` with a merge commit; `main` content should always equal `dev`
  right after a deploy.
- npm packages are published separately, from GitHub Actions → "Publish npm packages" on `main`, after the
  deploy. It skips versions already on npm, so a run that stopped halfway can be run again.
  Exception until 0.0.0: the `@liteds/icons*` prereleases (`0.0.0-next.N`, dist-tag `next`) are published from `dev`.
