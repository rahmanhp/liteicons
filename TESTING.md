# Testing

| Layer      | Tool       | Command            | What it covers |
| ---------- | ---------- | ------------------ | -------------- |
| Lint       | ESLint     | `npm run lint`     | Next.js and React rules |
| Types      | TypeScript | `npm run typecheck`| Whole project |
| Unit       | Vitest     | `npm test`         | Icon data integrity and helper functions |
| End-to-end | Playwright | `npm run test:e2e` | Browser flows, content pages, SEO files, accessibility (desktop + mobile) |

CI runs all of them on every push and pull request to `dev`, `staging` and `main`
(`.github/workflows/ci.yml`).

## Unit tests — `tests/unit`

- **`icons-data.test.ts`** checks the files in `icons/`: 1,253 icons in 34 categories, unique URL-safe
  slugs, no leftover HTML entities, one valid 24×24 `currentColor` SVG per icon and style, and that every
  mask id is unique and referenced. Run it after re-extracting icons from Figma.
- **`icons-lib.test.ts`** covers `src/lib/icons.ts`: category counts, component names, SVG and JSX output.
- **`icons-audit.test.ts`** audits icon geometry: every shape stays inside the 24px frame with at least
  1.5px padding, and Solid, Stroke and Twotone of one icon stay within 1px of each other. It caught the
  Solid Spray Bottle losing its spray dots (they were white in Figma, so they became cut-outs).
- **`sitemap.test.ts`**: every sitemap URL has the live release's date (`SITE.releaseDate`), the same on every
  build, and `changeFrequency`/`priority` stay per page.
- **`package-managers.test.ts`**: the install command for npm, yarn, pnpm and bun, peer dependencies in the same
  command, and only known package managers accepted from storage.
- **`search.test.ts`**: every icon has tags, name matches come first, tags match by prefix.
- **`bundle.test.ts`**: the bundle keeps only valid icons, styles and colors, one entry per icon and style, a
  size cap, file names with the custom color, and the README credit line.
- **`stats.test.ts`**: event validation, Basic Auth, and the counters against an in-memory Redis (daily totals,
  top icons, styles, downloads, bundles, missed searches, rate limit).
- **`package.test.ts`**: builds both npm packages; `lite-icons-react` renders icons with React (same paths as the website, unique mask
  ids, props), loads it with `require()`, type-checks a TypeScript usage file, and checks tree-shaking; `lite-icons` checks `toSvg` output, escaping,
  unique mask ids, require(), types and tree-shaking.
- **`release.test.ts`**: release date format and the "Released … ago" text.

## End-to-end tests — `tests/e2e`

Playwright starts the production server (`npm run start`), so build first:

```bash
npm run build
npm run test:e2e
```

- **`browser.spec.ts`**: the grid loads real icons, search and the empty state, opening details,
  switching style, copying SVG to the clipboard, restoring state from the URL, closing with Escape,
  and no horizontal overflow.
- **`pages.spec.ts`**: icon pages (title, canonical URL, JSON-LD), 404 for unknown icons, docs and legal
  pages, sitemap size, robots.txt and the IndexNow key file.
- **`a11y.spec.ts`**: axe-core checks for WCAG 2.1 A/AA on every page type (home, detail panel, icon page,
  docs, legal pages, 404) in light and dark, plus the open mobile menu and the bundle dialog.
- **`menu-bundle.spec.ts`**: Support this links to PayPal (header, mobile menu, footer); the mobile menu opens,
  navigates and closes with Escape; the bundle adds icons with their own style and color, survives a reload, and
  downloads a ZIP whose files and colors are checked.
- **`stats.spec.ts`**: `/stats` needs the password and is noindex; the tracking endpoint accepts only valid,
  same-site events; copying an icon sends one.
- **`install-tabs.spec.ts`**: npm / yarn / pnpm / bun tabs on every install command (Docs, Packages): one pick
  switches all of them and is remembered across reloads and pages, ARIA tabs with arrow keys, Home and End, the
  copy button follows the pick, and React Native installs `react-native-svg` in every tab.
- **`docs-toc.spec.ts`**: the Docs "On this page" sidebar marks the current section (desktop); on small screens
  the bar opens the list, jumps to a section and collapses on a pick, on scroll and with Escape; the mobile menu
  covers the page, locks its scroll (restored on close) and scrolls itself on short screens.
- **`favicon.spec.ts`**: the favicon follows the theme, including after a reload in dark mode.
- **`downloads.spec.ts`**: version chip, search by tag, and the Download all dialog (White left, Black
  right, theme-matching version focused, ZIP reachable).

Each test runs on a desktop and a mobile viewport. Traces are off locally; to debug a failure, run it
again with `--trace on` and open the trace with `npx playwright show-trace`.

## Manual checks before promoting to `main`

- Open the preview on a phone and on desktop, in light and dark mode.
- Copy an icon into a real project (HTML and React) and check it renders and follows `color`.
- Download a PNG and an SVG and open them.
