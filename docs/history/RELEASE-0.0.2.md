# Release 0.0.2 — Dec 4, 2026

Archived from `docs/RELEASE-CHECKLIST.md` after the release.

## Scope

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

## Checks on `dev`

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

## Release

- [x] `CHANGELOG.md` and the Docs changelog written by hand, user-facing language
- [x] `node deploy.js preview 0.0.2` shows the intended version
- [x] `node deploy.js release "chore: release 0.0.2" 0.0.2` (bumps every version, sets `releaseDate`, tags `dev`)
  - Done Dec 4 (`3b2ac81`, `releaseDate` 2026-12-04). The tag `v0.0.2` was made locally but cloud sessions can't
    push tags, so the push with `--follow-tags` failed and `dev` was pushed without it: Rahman creates `v0.0.2`
    (`3b2ac81`) with the other tags
- [x] `node deploy.js deploy "chore: deploy 0.0.2"` on the same day (`releaseDate` = day of the push to `main`)
  - `staging` and `main` = `3b2ac81` (fast-forward). The script's optional `npx vercel --yes` step stopped at
    the Vercel CLI login (not available in cloud sessions); the push to `main` deployed by itself
- [x] CI green on `main`, Vercel production READY (`dpl_A8AsgeKxzgnfYhyhHik9T9WcBbqa`)
- [x] Do **not** run "Publish npm packages" for 0.0.2
- [ ] (Moved to the checklist's "Not tied to a version") Figma "Lite Icons" file (`I4Uv7aIETn39AecpwywG3p`, page Application): website snapshots replaced in place
      (Desktop and Mobile sections, Light/Dark, same names and positions; shift rows down if a page got taller)
- [x] This part copied to `docs/history/RELEASE-0.0.2.md`
