# Testing

| Layer      | Tool       | Command            | What it covers |
| ---------- | ---------- | ------------------ | -------------- |
| Lint       | ESLint     | `npm run lint`     | Next.js and React rules |
| Types      | TypeScript | `npm run typecheck`| Whole project |
| Unit       | Vitest     | `npm test`         | Icon data integrity and helper functions |
| End-to-end | Playwright | `npm run test:e2e` | Browser flows, content pages, SEO files, accessibility (desktop + mobile) |

CI (`.github/workflows/ci.yml`) saves Actions minutes: pushes and pull requests to `dev` run lint, typecheck, unit
tests and build; a push to `staging` (every release) also runs the full Playwright suite on that build; `main` gets no
run (same content as `staging`); docs-only changes start no run. The full e2e suite runs in the cloud session before
every push to `dev`, and can be run in CI by hand (Actions → CI → Run workflow).

## Unit tests — `tests/unit`

- **`icons-data.test.ts`** checks the files in `icons/`: 1,253 icons in 34 categories, unique URL-safe
  slugs, no leftover HTML entities, one valid 24×24 `currentColor` SVG per icon and style, and that every
  mask id is unique and referenced. Run it after re-extracting icons from Figma.
- **`icons-lib.test.ts`** covers `src/lib/icons.ts`: category counts, component names, SVG and JSX output.
- **`icons-audit.test.ts`** audits icon geometry: every shape stays inside the 24px frame with at least
  1.5px padding, and Solid, Stroke and Twotone of one icon stay within 1px of each other. It caught the
  Solid Spray Bottle losing its spray dots (they were white in Figma, so they became cut-outs).
- **`sitemap.test.ts`**: every sitemap URL has the live release's date (`SITE.releaseDate`), the same on every
  build; every page is listed once and Home has priority 1.
- **`content.test.ts`**: every MDX page has its entry in the content map and the nav tree (and back), hrefs are
  unique, the sidebar and pager link only `ready` pages, and no copy still names the old bundle key.
- **`search.test.ts`**: every icon has tags, name matches come first, tags match by prefix.
- **`bundle.test.ts`**: the bundle keeps only valid icons, styles and colors, one entry per icon and style, a
  size cap, file names with the custom color, and the README credit line.
- **`package.test.ts`**: builds both npm packages; `@liteds/icons-react` renders icons with React (same paths as the website, unique mask
  ids, props), loads it with `require()`, type-checks a TypeScript usage file, and checks tree-shaking; `@liteds/icons` checks `toSvg` output, escaping,
  unique mask ids, require(), types and tree-shaking.
- **`release.test.ts`**: the release date format ("1 Dec 2026").

### Component tests — `tests/unit/components`

React components rendered in jsdom with Testing Library, as in Lite (`// @vitest-environment jsdom` per file;
`vitest.setup.ts` adds jest-dom matchers and the jsdom shims Radix needs, and clears the DOM and LocalStorage
after each test). `helpers.tsx` renders inside the Toaster and reads an icon's SVG body.

- **`controls.test.tsx`**: `ColorField` (Auto, lower-case hex, reset) and `AddToBundle` (add, update the color,
  remove, a toast for each, one entry per style).
- **`dialogs.test.tsx`**: `BundleDialog` (empty state, list, remove, clear only after confirming) and `IconPanel`
  (bottom sheet with the name and `HeartStrokeIcon` code, style switch, Copy SVG in the picked size and color,
  close).

## End-to-end tests — `tests/e2e`

Playwright starts the production server (`npm run start`), so build first:

```bash
npm run build
npm run test:e2e
```

Shared setup lives in `helpers.ts`: `ROUTES` (every static route; a new route gets its path there), `openPage`
(stubs Vercel's `/_vercel/*` scripts) and `useTheme` (sets `liteds:theme`).

- **`pages.spec.ts`**: every route in `ROUTES` loads with one H1, 404 for unknown pages and icons, the old `/?q=`
  links redirect to `/icons`, icon pages (title, canonical URL, JSON-LD), Packages, sitemap, robots.txt and the
  IndexNow key file.
- **`browser.spec.ts`**: `/icons` search (name and tag), state restored from the URL, no results, categories,
  the details panel (arrow keys, Escape), the bottom sheet on small screens, copying SVG, the `/` shortcut and
  the Download all dialog.
- **`bundle.spec.ts`**: adding icons with their own style and color, migration from the old `lite-icons-bundle`
  key to `liteds:icons-bundle`, the ZIP contents, remove and clear.
- **`site.spec.ts`**: the search dialog, header and menu navigation, the favicon following the site theme, "Find a
  page" and the Lite ecosystem links in the sidebar and drawer, Copy page, and the theme toggle surviving a reload.
- **`layout.spec.ts`**: no route scrolls sideways at 1440, 1024, 768 or 375px (desktop project).
- **`a11y.spec.ts`**: axe-core (WCAG 2.1 A/AA) on every route in `ROUTES`, the details panel, the no-results
  state and the 404 page, plus the bundle, Download all and search dialogs, in Light and Dark.
- **`figma-plugin.spec.ts`**: the Figma plugin UI.

Each test runs on a desktop and a mobile viewport. Traces are off locally; to debug a failure, run it
again with `--trace on` and open the trace with `npx playwright show-trace`.

## Manual checks before promoting to `main`

- Open the preview on a phone and on desktop, in light and dark mode.
- Copy an icon into a real project (HTML and React) and check it renders and follows `color`.
- Download a PNG and an SVG and open them.
