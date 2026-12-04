# Release checklist — 0.0.2, then 0.1.0

- **0.0.2** (Dec 4): maintenance and security upgrades, the mobile menu fix and the Docs side navigation. The
  npm packages move to 0.0.2 in the repo with everything else but are **not published**.
- **0.1.0** (once npm Support unlocks the account): the npm packages launch.

While Lite Icons is in 0.0.x, pass the version explicitly (`node deploy.js preview 0.0.2` shows what `release` will
produce). Tick `[x]` when an item is done; write a note under an item when something needs changing. After each
release, copy its part of this file to `docs/history/RELEASE-<version>.md` and remove it here.

**Links**

- Production: https://liteicons.vercel.app · `dev` preview: https://liteicons-dev.vercel.app
- Figma (website and design system): https://www.figma.com/design/I4Uv7aIETn39AecpwywG3p
- Figma (Community file): https://www.figma.com/community/file/1709892085085750842/lite-icons
- Figma plugin: https://www.figma.com/community/plugin/1709631631139769940

---

## Status

On Dec 3, 2026: 0.0.1 is live on liteicons.vercel.app (`main` = `f3e9c8c`). The npm publish run failed with 403
"Your account has been temporarily suspended" (0.0.1 was not published; npm only has `lite-icons` and
`lite-icons-react` at `0.0.0` from an earlier run, the other five packages don't exist there yet); Rahman contacted
npm Support (Account) on Dec 3. The GitHub repository and the Vercel project are named `liteicons` (renamed from
`lite-icons`).

## Not tied to a version

- [ ] Git tags `v0.0.0` (`a216c75`) and `v0.0.1` (`f3e9c8c`): created by Rahman (GitHub Releases or
      `git tag -a … && git push origin v0.0.0 v0.0.1`); cloud sessions can't push tags
- [ ] Figma plugin approved (the site switches the plugin links on by itself within an hour)
- [ ] SEO: indexing in Google Search Console (see [SEO.md](SEO.md))

---

## 0.0.2 — maintenance and enhancements

### Scope

Already on `dev`:

- [x] Tooling and docs aligned with Calcsss: `CLAUDE.md`, `NOTES.md`, `PRD.md`, `.claude/`, husky + commitlint,
      commit-and-tag-version (`release`), `deploy.js`, `.gitattributes`, `PLAYWRIGHT_CHROMIUM_PATH`
- [x] Vitest 3.2.7 → **5.1.1** (security: critical advisories in `tinypool` and `@vitest/mocker`; test tooling
      only, not shipped to the site)
  - Done Dec 3 (`bd5e9cc`). `@types/node` moved to `^22.20.5` (Vitest 5 peer; matches `.nvmrc`). npm 10.9 hits an
    arborist bug (`Cannot read properties of null (reading 'edgesOut')`) on this install; the lockfile was made with
    `npx npm@11 install`, and `npm ci` on npm 10 works with it
- [x] Next.js 15.5.29 → **16.4.6** (security: high advisory in the `postcss` bundled by Next; build time only; no
      Next 15 release has the fix)
  - Done Dec 3 (`9ecc6ca`). `npm audit` reports 0 vulnerabilities. `src/middleware.ts` → `src/proxy.ts`; ESLint
    flat config without `@eslint/eslintrc`; the new `react-hooks/set-state-in-effect` errors fixed in theme toggle,
    version chip, mobile menu, stats dashboard and icon browser (one intended URL restore after hydration keeps a
    commented disable); `tsconfig` `jsx` is now `react-jsx` (set by Next)
- [x] Fix: the mobile menu covers the whole screen below the header, with the same blur as the header; the page
      behind can't scroll while it is open (no sideways shift) and the menu scrolls itself when it is taller than
      the screen. A tap on its empty area closes it; widening the window past the header breakpoint closes it too
  - The header blur moved to its own layer: a `backdrop-filter` on the header made it the containing block of the
    fixed menu, which iOS Safari can't touch-scroll
- [x] Feature: Docs "On this page" navigation (`src/components/page-toc.tsx`, used by every page with a `toc`)
  - From 1024px: sticky sidebar with the current section marked (`aria-current="location"`)
  - Below 1024px: a bar at the bottom shows the current section; it opens the list, which collapses on a pick, on
    scroll, on a tap outside and with Escape (focus returns to the bar). The list is an extension of the bar (one card):
    it grows upward out of the bar by height only, with its content anchored at the top (340ms), and shrinks back
    into it (280ms), on an even ease-in-out. Instant with reduced motion (transition delays are reset there too);
    closed, the list is inert
  - e2e: `tests/e2e/docs-toc.spec.ts`

- [x] Fix: "Explore icons" sometimes lost its `#icons` jump when clicked while the page was still loading. The
      icon browser no longer rewrites the URL when its query hasn't changed (that triggered a Next.js router update
      that dropped the hash). This was also the flaky "hero buttons" e2e test

Moved to 0.1.0: `@upstash/redis` 1.41.1 (Dependabot PR #11, not two weeks old before Dec 8; Rahman released on
Dec 4).

### Checks on `dev`

- [x] CI is green on the latest `dev` push (check job and e2e job)
- [x] Locally: `npm run lint && npm run typecheck && npm test && npm run build && npm run test:e2e`
- [x] Vercel preview of `dev` at 1440, 1080, 1079, 768 and 375px, light and dark. Look at:
  - Theme toggle, version chip tooltip, Retry when icons fail to load, `/stats` password and dashboard refresh
  - Mobile menu: covers the screen with the header blur, the page behind doesn't scroll, the menu scrolls on a
    short screen (iPhone in landscape), closes after navigating
  - Docs: sidebar marks the current section while scrolling; on a phone the bottom bar opens and collapses with an
    animation (on a tap, a pick and while scrolling the page)
  - Home: "Explore icons" jumps to the icons right after the page loads
- [x] Rahman confirms `dev` is bug-free and says to release (Dec 4)

### Release

- [x] `CHANGELOG.md` and the Docs changelog written by hand, user-facing language
- [ ] `node deploy.js preview 0.0.2` shows the intended version
- [ ] `node deploy.js release "chore: release 0.0.2" 0.0.2` (bumps every version, sets `releaseDate`, tags `dev`)
- [ ] `node deploy.js deploy "chore: deploy 0.0.2"` on the same day (`releaseDate` = day of the push to `main`)
- [ ] CI green on `main`, Vercel production READY
- [ ] Do **not** run "Publish npm packages" for 0.0.2
- [ ] Figma "Lite Icons" file (`I4Uv7aIETn39AecpwywG3p`, page Application): website snapshots replaced in place
      (Desktop and Mobile sections, Light/Dark, same names and positions; shift rows down if a page got taller)
- [ ] This part copied to `docs/history/RELEASE-0.0.2.md`

---

## 0.1.0 — npm packages launch

### Before

- [ ] npm account unlocked by npm Support
- [ ] Deadlines (GitHub changelog, Jul 8, 2026: npm install-time security and GAT bypass2fa deprecation):
  - `NPM_TOKEN` is valid until about Dec 31, 2026, and 2FA-bypass tokens lose direct publishing around January
    2027. If the account is unlocked after that, the first publish is done by Rahman from his machine
    (`npm publish` with a 2FA code), then Trusted Publishing is set up
  - A new Trusted Publishing configuration must publish within **2 days**, or it expires and has to be recreated

### Scope

- [ ] `@upstash/redis` 1.41.1 (Dependabot PR #11, after Dec 8)

### Release

- [ ] `CHANGELOG.md` and the Docs changelog: the npm packages are available
- [ ] `node deploy.js preview 0.1.0`, then `release "chore: release 0.1.0" 0.1.0` and `deploy` on the same day
- [ ] CI green on `main`, Vercel production READY
- [ ] GitHub Actions → "Publish npm packages" on `main`: dry run, then publish (all seven at 0.1.0)
- [ ] Trusted Publishing on all seven packages: GitHub Actions, user `rahmanhp`, repository `liteicons`, workflow
      `publish-npm.yml`, no environment, **Allow npm publish** on (configurations made after Sep 3, 2026 default to
      stage-only); then Publishing access → "disallow tokens" and delete `NPM_TOKEN` (GitHub secret and npm token)
- [ ] Packages and Docs pages switch from "Coming soon" to live by themselves (within an hour)
- [ ] Figma snapshots updated in place; this part copied to `docs/history/RELEASE-0.1.0.md`

---

## Later (not planned for a version)

- [ ] TypeScript `^5` → 7 — **blocked for now**: TypeScript 7 (7.0.2) ships no classic JS API (only `unstable/*`),
      `typescript-eslint` 8.74 supports `typescript <6.1.0`, and Next's build type check needs the same API. Wait
      for `typescript-eslint` and Next to support 7; TypeScript 6.0.3 is possible in between
- [ ] Custom domain (e.g. `liteicons.com`): update `SITE.url` in `src/lib/site.ts` and add a Domain property in
      Search Console (see [SEO.md](SEO.md))
