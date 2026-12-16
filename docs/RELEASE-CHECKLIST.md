# Release checklist — 0.1.0

- **0.0.2** (released Dec 4): see [history/RELEASE-0.0.2.md](history/RELEASE-0.0.2.md). The npm packages are
  at 0.0.2 in the repo but were **not published**.
- **0.1.0** (once npm Support unlocks the account): the npm packages launch.

While Lite Icons is in 0.0.x, pass the version explicitly (`node deploy.js preview 0.1.0` shows what `release` will
produce). Tick `[x]` when an item is done; write a note under an item when something needs changing. After each
release, copy its part of this file to `docs/history/RELEASE-<version>.md` and remove it here. Tags come from
the "Tag releases" workflow after `deploy`; Figma website snapshots are made once per major (see "Later").

**Links**

- Production: https://liteicons.vercel.app · `dev` preview: https://liteicons-dev.vercel.app
- Figma (website and design system): https://www.figma.com/design/I4Uv7aIETn39AecpwywG3p
- Figma (Community file): https://www.figma.com/community/file/1709892085085750842/lite-icons
- Figma plugin: https://www.figma.com/community/plugin/1709631631139769940

---

## Status

On Dec 4, 2026: 0.0.2 is live on liteicons.vercel.app (`main` = `staging` = `dev` = `3b2ac81`). The npm account is
still suspended (the 0.0.1 publish run failed with 403 "Your account has been temporarily suspended"; npm only has
`@liteds/icons` and `@liteds/icons-react` at `0.0.0`); Rahman contacted npm Support (Account) on Dec 3. The GitHub
repository and the Vercel project are named `liteicons`.

## Not tied to a version

- [ ] Figma plugin approved (the site switches the plugin links on by itself within an hour)
- [x] SEO: indexing in Google Search Console (see [SEO.md](SEO.md)), done Dec 1

### Backlog — pick up when there is free time (goes into the next release once done)

**Docs: package sections, benchmarked on reicon.dev/docs/react (Dec 7).** Stay on the one `/docs` page with
anchors (`#react`, `#vue` …), no new routes. Agree on the details with Rahman before coding.

- [ ] One section per package, each in "On this page": Using JavaScript, React, Vue, Svelte, Astro, React Native,
      Angular ("Other frameworks" goes away). A package not on npm yet keeps its section with a "coming soon on
      npm" note instead of the install block
- [ ] The same sub-sections in each, skipped where they don't apply (Angular uses an `[icon]` input):
  - Installation: the install tabs plus the required versions (React ≥18, Vue ≥3.2, Svelte ≥4, Astro ≥3,
    Angular ≥16, React Native ≥0.70 with `react-native-svg` ≥13)
  - Basic usage: one complete component, not a fragment
  - Styles: the component names per style (`HeartIcon`, `HeartSolidIcon`, `HeartTwotoneIcon`) and the per-style
    entries (`/solid` …)
  - Props: a table with Prop, Type, Default, Description (`size`, `color`, `title`, `ref`, any SVG attribute)
  - Styling & color: `currentColor` inheritance, color formats, Tailwind `className`, whole-pixel sizes
  - Accessibility: decorative by default (`aria-hidden`), `title` for meaningful icons, icon-only buttons, `ref`
  - TypeScript (`LiteIconProps`, `LiteIcon`) and tree-shaking (`sideEffects: false`, named imports, per-style
    entries, avoid `import *`)
  - Troubleshooting: color not changing, blurry at fractional sizes, wrong style name, React Native without
    `react-native-svg`
  - React only: `icons.json` metadata for building a picker
- [ ] `CodeBlock` component: a title (JSX, Vue, …) and a copy button on every Docs code block
- [ ] Links: "On this page", the Packages "Guide" buttons and the package READMEs point to each package's anchor
- [ ] Tests: e2e that every package section has Installation and Basic usage and the anchors work; axe stays green;
      update `docs-toc.spec.ts` for the new items
- [ ] To decide: a "Prompt" tab (an install prompt for AI assistants) next to npm / yarn / pnpm / bun, a
      "Copy page" button (the page as Markdown), and `secondaryColor` for Twotone (a package feature, all seven
      packages; Reicon has it). Not applicable to Lite Icons: `strokeWidth` (icons are filled outlines), a `weight`
      prop (one component per style instead), a CDN custom element (direct SVG URLs instead)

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
- [x] Stats keys prefixed `liteicons:` instead of `li:` (the Upstash database, now `lite-designsystem`, is shared
      with other projects)
- [x] Install commands on Packages and Docs get npm / yarn / pnpm / bun tabs (`src/components/install-command.tsx`):
      each block keeps its own pick (npm on every page load, nothing saved), ARIA tabs with keyboard support; e2e
      `install-tabs.spec.ts`
- [x] SEO: sitemap `lastModified` = `SITE.releaseDate` instead of the build time (all 1,258 URLs)
- [x] SEO: IndexNow, same as Calcsss: key file `public/<key>.txt` and `.github/workflows/indexnow.yml` (after a
      successful Vercel Production deployment, or by hand) submit every sitemap URL to api.indexnow.org; see
      [SEO.md](SEO.md#indexnow)

### Release

- [ ] `CHANGELOG.md` and the Docs changelog: the npm packages are available
- [ ] `node deploy.js preview 0.1.0`, then `release "chore: release 0.1.0" 0.1.0` and `deploy` on the same day
- [ ] CI green on `main`, Vercel production READY
- [ ] "Tag releases" workflow is green and tags `v0.0.0`, `v0.0.1`, `v0.0.2` and `v0.1.0` are on GitHub
      (`git ls-remote --tags origin`); if not, re-run it from the cloud session (never ask Rahman to tag)
- [ ] Right after the deploy: rename the five production stats keys `li:production:{daily,icons,styles,all,misses}`
      → `liteicons:production:…` from the cloud session (Upstash REST API; Rahman saves the token as a network
      secret through the session's form). Events between the deploy and the rename are few and may be overwritten;
      then check `/stats` shows the old numbers. Preview keys can stay
- [ ] The first IndexNow run (Actions → IndexNow, started by the production deployment) is green
- [ ] GitHub Actions → "Publish npm packages" on `main`: dry run, then publish (all seven at 0.1.0)
- [ ] Trusted Publishing on all seven packages: GitHub Actions, user `rahmanhp`, repository `liteicons`, workflow
      `publish-npm.yml`, no environment, **Allow npm publish** on (configurations made after Sep 3, 2026 default to
      stage-only); then Publishing access → "disallow tokens" and delete `NPM_TOKEN` (GitHub secret and npm token)
- [ ] Packages and Docs pages switch from "Coming soon" to live by themselves (within an hour)
- [ ] This part copied to `docs/history/RELEASE-0.1.0.md`

---

## Later (not planned for a version)

- [ ] Before releasing **1.0.0**: snapshot production (the last 0.x) in the Figma "Lite Icons" file
      (`I4Uv7aIETn39AecpwywG3p`, page Application: Desktop and Mobile sections, Light/Dark). Same before each
      next major (the last 1.x before 2.0.0, and so on)

- [ ] TypeScript `^5` → 7 — **blocked for now**: TypeScript 7 (7.0.2) ships no classic JS API (only `unstable/*`),
      `typescript-eslint` 8.74 supports `typescript <6.1.0`, and Next's build type check needs the same API. Wait
      for `typescript-eslint` and Next to support 7; TypeScript 6.0.3 is possible in between
