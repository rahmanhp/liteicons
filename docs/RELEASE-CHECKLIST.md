# Release checklist — next version (0.0.2)

Version: **to be decided by Rahman** (`node deploy.js preview 0.0.2` shows what `release` will produce).
Tick `[x]` when an item is done; write a note under an item when something needs changing.
After the release, move this file to `docs/history/RELEASE-<version>.md` and start a fresh copy for the next one.

**Links**

- Production: https://liteicons.vercel.app
- Figma (website and design system): https://www.figma.com/design/I4Uv7aIETn39AecpwywG3p
- Figma (Community file): https://www.figma.com/community/file/1709892085085750842/lite-icons
- Figma plugin: https://www.figma.com/community/plugin/1709631631139769940

---

## 0. Still open from 0.0.1

Status on Dec 3, 2026: 0.0.1 is live on liteicons.vercel.app (`main` = `f3e9c8c`). The npm publish run failed with
403 "Your account has been temporarily suspended" (nothing was published); Rahman contacted npm Support (Account)
on Dec 3. The GitHub repository and the Vercel project are named `liteicons` (renamed from `lite-icons`).

- [ ] Git tags `v0.0.0` (`a216c75`) and `v0.0.1` (`f3e9c8c`): created by Rahman (GitHub Releases or
      `git tag -a … && git push origin v0.0.0 v0.0.1`); cloud sessions can't push tags

- [ ] npm account unlocked by npm Support → run "Publish npm packages" on `main` (publishes all seven at 0.0.1;
      `NPM_TOKEN` is valid until about Dec 31, 2026)
- [ ] Trusted Publishing on all seven packages: GitHub Actions, user `rahmanhp`, repository `liteicons`, workflow
      `publish-npm.yml`, no environment, **Allow npm publish** on; then Publishing access → "disallow tokens" and
      delete `NPM_TOKEN` (GitHub secret and npm token)
- [ ] Figma plugin approved (the site switches the plugin links on by itself within an hour)
- [ ] Figma "Lite Icons" file (`I4Uv7aIETn39AecpwywG3p`, page Application): website snapshots replaced in place for
      0.0.1, after the npm packages are out (Desktop and Mobile sections, Light/Dark, same names and positions;
      shift rows down if a page got taller)

## 1. Scope

- [ ] Every change for this version is on `dev` and listed below
  - Tooling and docs aligned with Calcsss: `CLAUDE.md`, `NOTES.md`, `PRD.md`, `.claude/`, husky + commitlint,
    commit-and-tag-version (`release`), `deploy.js`, `.gitattributes`, `PLAYWRIGHT_CHROMIUM_PATH`
- [ ] `@upstash/redis` 1.41.1 (Dependabot PR, after Dec 8)
- [ ] Major upgrades, one at a time: Vitest 5 → TypeScript 7 → Next.js 16

## 2. Checks on `dev`

- [ ] CI is green on the latest `dev` push (check job and e2e job)
- [ ] Locally: `npm run lint && npm run typecheck && npm test && npm run build && npm run test:e2e`
- [ ] Vercel preview of `dev` at 1440, 1080, 1079, 768 and 375px, light and dark
- [ ] Rahman confirms `dev` is bug-free and says to release

## 3. Release

- [ ] `CHANGELOG.md` and the Docs changelog written by hand, user-facing language
- [ ] `node deploy.js preview 0.0.2` shows the intended version
- [ ] `node deploy.js release "chore: release 0.0.2" 0.0.2` (bumps every version, sets `releaseDate`, tags `dev`)
- [ ] `node deploy.js deploy "chore: deploy 0.0.2"` on the same day (`releaseDate` = day of the push to `main`)
- [ ] CI green on `main`, Vercel production READY
- [ ] GitHub Actions → "Publish npm packages" on `main`: dry run, then publish
- [ ] Figma snapshots updated in place; this file moved to `docs/history/RELEASE-0.0.2.md`
