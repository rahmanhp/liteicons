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
403 "Your account has been temporarily suspended" (0.0.1 was not published; npm only has `lite-icons` and
`lite-icons-react` at `0.0.0` from an earlier run, the other five packages don't exist there yet); Rahman contacted
npm Support (Account) on Dec 3. The GitHub repository and the Vercel project are named `liteicons` (renamed from
`lite-icons`).

- [ ] Git tags `v0.0.0` (`a216c75`) and `v0.0.1` (`f3e9c8c`): created by Rahman (GitHub Releases or
      `git tag -a … && git push origin v0.0.0 v0.0.1`); cloud sessions can't push tags

- [ ] npm account unlocked by npm Support → run "Publish npm packages" on `main` (publishes all seven at 0.0.1;
      `NPM_TOKEN` is valid until about Dec 31, 2026)
- [ ] Trusted Publishing on all seven packages: GitHub Actions, user `rahmanhp`, repository `liteicons`, workflow
      `publish-npm.yml`, no environment, **Allow npm publish** on; then Publishing access → "disallow tokens" and
      delete `NPM_TOKEN` (GitHub secret and npm token)
  - Only possible after the first publish: Vue, Svelte, Astro, React Native and Angular don't exist on npm yet, so
    their settings can't be opened until 0.0.1 is out
- [ ] Figma plugin approved (the site switches the plugin links on by itself within an hour)
- [ ] Figma "Lite Icons" file (`I4Uv7aIETn39AecpwywG3p`, page Application): website snapshots replaced in place for
      0.0.1, after the npm packages are out (Desktop and Mobile sections, Light/Dark, same names and positions;
      shift rows down if a page got taller)

## 1. Scope

- [ ] Every change for this version is on `dev` and listed below
  - Tooling and docs aligned with Calcsss: `CLAUDE.md`, `NOTES.md`, `PRD.md`, `.claude/`, husky + commitlint,
    commit-and-tag-version (`release`), `deploy.js`, `.gitattributes`, `PLAYWRIGHT_CHROMIUM_PATH`

**High priority — security (`npm audit`, Dec 3)**

- [x] Vitest 3.2.7 → **5.1.1** (released Nov 18; 5.1.2 is under two weeks old). Fixes critical advisories in
      `tinypool` (prototype pollution → RCE) and `@vitest/mocker` (path traversal, code injection), affected up to
      4.1.10. Test tooling only, not shipped to the site. Two majors at once: check the 4.x and 5.x migration notes
      against `vitest.config.ts` and `tests/unit/`
  - Done Dec 3 (`bd5e9cc`). `@types/node` moved to `^22.20.5` (Vitest 5 peer; matches `.nvmrc`). npm 10.9 hits an
    arborist bug (`Cannot read properties of null (reading 'edgesOut')`) on this install; the lockfile was made with
    `npx npm@11 install`, and `npm ci` on npm 10 works with it
- [x] Next.js 15.5.29 → **16** (pick a 16.x release at least two weeks old). Fixes a high advisory in the `postcss`
      bundled by Next (XSS in stringify, arbitrary `.map` file read via `sourceMappingURL`); build time only. No
      Next 15 release has the fix, only 16.3 and later
  - Done Dec 3 (`9ecc6ca`): Next and `eslint-config-next` **16.4.6** (Nov 9). `npm audit` reports 0
    vulnerabilities. `src/middleware.ts` → `src/proxy.ts`; ESLint flat config without `@eslint/eslintrc`; the new
    `react-hooks/set-state-in-effect` errors fixed in theme toggle, version chip, mobile menu, stats dashboard and
    icon browser (one intended URL restore after hydration keeps a commented disable); `tsconfig` `jsx` is now
    `react-jsx` (set by Next)
  - Check on the `dev` preview: theme toggle, version chip tooltip, mobile menu closing after navigating, Retry
    when icons fail to load, `/stats` password and dashboard refresh

**Normal priority**

- [ ] TypeScript `^5` → 7, after Next.js 16 — **blocked for now**: TypeScript 7 (7.0.2) ships no classic JS API
      (only `unstable/*`), `typescript-eslint` 8.74 supports `typescript <6.1.0`, and Next's build type check needs
      the same API. Wait for `typescript-eslint` and Next to support 7; TypeScript 6.0.3 is possible in between
- [ ] `@upstash/redis` 1.41.1 (Dependabot PR #11, after Dec 8)

Order for the major upgrades, one at a time: Vitest 5 → Next.js 16 → TypeScript 7.

**Later (not for this version)**

- [ ] Custom domain (e.g. `liteicons.com`): update `SITE.url` in `src/lib/site.ts` and add a Domain property in
      Search Console (see [SEO.md](SEO.md))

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
