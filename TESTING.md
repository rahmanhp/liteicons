# Testing

| Layer      | Tool       | Command            | What it covers |
| ---------- | ---------- | ------------------ | -------------- |
| Lint       | ESLint     | `npm run lint`     | Next.js and React rules |
| Types      | TypeScript | `npm run typecheck`| Whole project |
| Unit       | Vitest     | `npm test`         | Icon data integrity and helper functions |
| End-to-end | Playwright | `npm run test:e2e` | Browser flows, content pages, SEO files, accessibility (desktop + mobile) |

E2e runs in GitHub Actions (`.github/workflows/ci.yml`), next to lint, typecheck, unit tests and build:

| When | E2e tests |
| ---- | --------- |
| Push to `dev` | The smoke set, tests tagged `@smoke` (`npm run test:e2e:smoke`) |
| Push to `staging` | The full suite; it must be green before `main` is updated |
| By hand (Actions → CI → Run workflow) | The full suite, on any branch |

Pushes that change only `*.md` files (except `CHANGELOG.md`) or `docs/` start no run. The smoke set covers one route
per kind of page (`SMOKE_ROUTES` in `tests/e2e/helpers.ts`) and the main flows; keep it small. In the cloud session run
only the specs a change touches. When Actions can't run (billing or quota), run the smoke set there before a push to
`dev` and the full suite before `checkpoint`.

## Unit tests — `tests/unit`

- **`icons-data.test.ts`** checks the files in `icons/`: 1,293 icons in 34 categories, unique URL-safe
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
- **`vercel.test.ts`**: the redirects of `vercel.json` lead to pages that exist, and which pushes Vercel builds.
- **`icon-code.test.ts`**: the code and the prompt of an icon page, per platform.
- **`whats-new.test.ts`**: every version in `CHANGELOG.md` has its highlight on Home.
- **`seo.test.ts`**, **`keyboard.test.ts`**, **`figma-plugin.test.ts`**: metadata, no keyboard by itself on touch, and a plugin
  panel that is up to date with its source.
- **`search.test.ts`**: every icon has tags, name matches come first, tags match by prefix.
- **`bundle.test.ts`**: the bundle keeps only valid icons, styles and colors, one entry per icon and style, a
  size cap, file names with the custom color, and the README credit line.
- **`package.test.ts`**: builds both npm packages; `@liteds/icons-react` renders icons with React (same paths as the website, unique mask
  ids, props), loads it with `require()`, type-checks a TypeScript usage file, and checks tree-shaking; `@liteds/icons` checks `toSvg` output, escaping,
  unique mask ids, require(), types and tree-shaking.
- **`native.test.ts`**: the data of the Swift, Android and Windows packages: every icon and style is drawn and compared
  with its SVG pixel by pixel, names are unique, and the committed Swift files are up to date. Each package also has its
  own tests in `native/` (XCTest, JUnit with Robolectric, and a small WinUI app that draws every icon), run by
  `native.yml` on macOS, Ubuntu and Windows.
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

Playwright serves the static export (`npm run start`, which follows `vercel.json` too), so build first:

```bash
npm run build
npm run test:e2e
```

Shared setup lives in `helpers.ts`: `ROUTES` (every static route; a new route gets its path there), `openPage`
(stubs Vercel's `/_vercel/*` scripts) and `useTheme` (sets `liteds:theme`).

- **`pages.spec.ts`**: every route in `ROUTES` loads with one H1, 404 for unknown pages and icons, the old `/?q=`
  links redirect to `/icons`, old addresses redirect, icon pages (title, canonical URL, JSON-LD), Download, sitemap, robots.txt and the
  IndexNow key file.
- **`browser.spec.ts`**: `/icons` search (name and tag), state restored from the URL, no results, categories,
  the details panel (arrow keys, Escape), the bottom sheet on small screens, copying SVG, the `/` shortcut and
  the Download all dialog.
- **`bundle.spec.ts`**: adding icons with their own style and color, migration from the old `lite-icons-bundle`
  key to `liteds:icons-bundle`, the ZIP contents, remove and clear.
- **`site.spec.ts`**: the search dialog, header and menu navigation, the favicon following the site theme, "Find a
  page", the sections that start open and the Lite ecosystem links in the sidebar and drawer, and the theme toggle surviving a reload.
- **`home.spec.ts`**: the moving rows of icons on Home, their tooltips and links, also with Reduce Motion and the keyboard.
- **`icon-page.spec.ts`**: the preview, code per platform, Copy prompt, Copy page, Previous and Next.
- **`platform.spec.ts`**: the platform picker, and `/setup` opening the platform picked last.
- **`install-command.spec.ts`**: the npm, pnpm, yarn and bun tabs.
- **`scroll-bars.spec.ts`**: the floating scroll bars.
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
