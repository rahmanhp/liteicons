# Release checklist — 0.0.3

Version: **0.0.3**, released together with Lite 0.0.3, Lite Fonts 0.0.2 and Lite Logos 0.0.3 (`node deploy.js preview 0.0.3`
shows what `release` will produce).
Tick `[x]` when an item is done; write a note under an item when something needs changing.
After the release, move this file to `docs/history/RELEASE-<version>.md` and start a fresh copy for the next one.
Earlier releases: [`docs/history/`](history).

**Links**

- Production: https://liteicons.vercel.app · `dev` preview: https://liteicons-dev.vercel.app
- Figma (website and design system): https://www.figma.com/design/I4Uv7aIETn39AecpwywG3p
- Figma (Community file): https://www.figma.com/community/file/1709892085085750842/lite-icons
- Figma plugin: https://www.figma.com/community/plugin/1709631631139769940

---

## 1. Scope

- [ ] Every change for this version is on `dev` and listed below
  - Packages for Swift, Android and Windows
  - The site is a static export; redirects moved to `vercel.json`; previews of `dev` only with `[preview]`
  - The header shows Icons, Get Started, Tools and Resources on every page; `/icons` keeps its filter sidebar
  - No address starts with `/docs` any more, and `/packages` became `/setup/<platform>` and `/download`; old links redirect
  - Every section has a page: `/get-started`, `/tools`, `/resources`, `/support` and `/legal`
  - Icon pages: the icon in real use, code per platform, Copy prompt, Copy page, Open in, share, Previous and Next
  - Lite Fonts, floating scroll bars, soft motion in the docs, no keyboard by itself on touch screens
  - Figma plugin: Lite Sans, floating scroll bars and Lite dropdowns
  - `SECURITY.md`, `CONTRIBUTING.md`, the pull request template, `docs/LITE-ICONS.md`
  - 40 new icons, once Rahman has approved the drawings
- [ ] `KNOWN_ISSUES` in `tests/e2e/a11y.spec.ts` is empty, or each entry is agreed with Rahman

## 2. Checks on `dev`

- [ ] CI run of the last push to `dev` is green (lint, typecheck, unit tests, build, smoke e2e)
- [ ] Vercel preview of `dev` at 1440, 1024, 768 and 375px (see `TESTING.md` → Manual)
- [ ] Rahman confirms `dev` is bug-free and says to release

## 3. Release

- [ ] `CHANGELOG.md` entry written by hand, user-facing language, dated the release day
- [ ] `node deploy.js preview` shows the intended version (pass a target if not)
- [ ] `node deploy.js release "chore: release X.X.X" [X.X.X]` — run it once; if the push fails, push the
      branch yourself instead of running `release` again (a second run bumps the version again)

## 4. Staging

- [ ] `npm run checkpoint` (`dev` → `staging`)
- [ ] CI on `staging` is green, full e2e suite included; if not, fix on `dev` and run `checkpoint` again
- [ ] Rahman reviewed https://liteicons-staging.vercel.app and says to go to `main`

## 5. Deploy

- [ ] `node deploy.js deploy` (or `npm run deploy`)
- [ ] `dev`, `staging` and `main` have the same content
- [ ] Vercel production deployment is READY
- [ ] "Tag releases" workflow is green and tag `vX.X.X` is on GitHub (`git ls-remote --tags origin`); if not,
      re-run the workflow from the cloud session (never ask Rahman to tag)
- [ ] Production: every route loads, sitemap shows the release date (`SITE.releaseDate`)
- [ ] "Publish npm packages" and "Publish native packages" on `main`, dry run first
- [ ] "IndexNow" workflow run is green (HTTP 200/202); if it did not run, dispatch it from the cloud session
      (`gh api -X POST repos/rahmanhp/liteicons/actions/workflows/indexnow.yml/dispatches -f ref=main`)

---

## Not tied to a version

- [ ] Figma plugin approved (then set `figmaPluginLive`)
- [ ] To decide: `secondaryColor` for Twotone in all seven npm packages
- [ ] Before releasing **1.0.0**: snapshot production (the last 0.x) in the Figma "Lite Icons" file
      (`I4Uv7aIETn39AecpwywG3p`, page Application). Same before each next major
