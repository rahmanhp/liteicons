# Changelog

All notable changes to Lite Icons. The format follows [Keep a Changelog](https://keepachangelog.com/),
and versions follow [Semantic Versioning](https://semver.org/).

The current version is **0.0.2**. The date is the push to `main` (Asia/Jakarta).

## [0.0.2] — 2026-12-04

### Added

- Docs "On this page" navigation marks the section you're reading. On wide screens it stays in the sidebar; on
  small screens a bar at the bottom shows the current section and opens the list of sections, which grows out of
  the bar and collapses again when you pick one, scroll or press Escape.

### Changed

- The menu on small screens covers the whole screen below the header with the header's blur. The page behind it
  no longer scrolls while it's open, and the menu scrolls on short screens (for example a phone in landscape).
- Next.js 16.4.6 and Vitest 5.1.1. Both close security advisories in the build and test tools (`npm audit`
  reports none); nothing that runs on the site was affected. `@types/node` follows Node 22.

### Fixed

- "Explore icons" sometimes didn't jump to the icons when clicked while the page was still loading.
- The theme toggle, version chip, mobile menu, stats dashboard and icon browser no longer set state in effects,
  so they render once instead of twice when they load.

## [0.0.1] — 2026-12-03

### Added

- Figma plugin on Figma Community: search the icons in Figma and FigJam, pick a style, size and color, and click
  or drag to insert. Listed on `/packages` with a link to its Community page.
- npm packages for more frameworks, with the same icon names and props as `lite-icons-react`: `lite-icons-vue`
  (Vue 3), `lite-icons-svelte` (Svelte 4 and 5), `lite-icons-astro` (Astro, no client JavaScript),
  `lite-icons-react-native` (react-native-svg) and `lite-icons-angular` (standalone `<lite-icon>` plus icon data).
  Listed on `/packages`, with an "Other frameworks" section in the Docs.
- `/packages` and the Docs check hourly whether each npm package is published and whether the Figma plugin has
  passed Figma's review: until then they show "Coming soon" / "In review", then switch on by themselves.
- Figma Community file "Lite Icons (Community)": all 1,253 icons as components with a Style variant (Stroke,
  Solid, Twotone), grouped by category, with real cut-outs, plus a cover and a Getting started page. Built with
  `scripts/figma-community/`. Linked from `/packages` and the Docs FAQ.

### Changed

- Tooltips are centered on their button and slide inward near the edge of the screen (8px gap), moving above
  the button when there's no room below. The stats chart tooltip stays inside its card.
- Code blocks and install commands wrap long lines instead of scrolling sideways.
- The "Support this" link is now labelled "Support".
- Footer credit line: "© 2026 Lite Icons · Created by Rahman Haryanto".
- The Open Graph image uses Inter, the site's font.
- npm packages are published with npm Trusted Publishing instead of a token.
- CI uses the current GitHub Actions (checkout 7, setup-node 7, cache 6, upload-artifact 7, download-artifact 8).
  Dependabot groups Actions updates into one monthly pull request, and Vercel skips Dependabot branches.
- Dependencies: React 19.3.1, Playwright 1.65.1, fflate 0.8.3. Dependabot no longer proposes major upgrades;
  those (Next.js 16, TypeScript 7, Vitest 5) are planned separately.

## [0.0.0] — 2026-12-01

First full release.

### Added

- 1,253 icons in Solid, Stroke and Twotone across 34 categories, extracted from Figma.
- Icon browser: search, category filters, style, size and color controls, detail panel with copy as
  SVG or React and SVG/PNG download, keyboard navigation, shareable URLs, light and dark themes.
- A static page for every icon (`/icons/<slug>`).
- Documentation, license (Lite Icons License: free for personal and commercial use, credit required, no
  reselling), terms of use, and privacy & cookies pages.
- SEO: per-page metadata, canonical URLs, sitemap, robots, Open Graph image, JSON-LD.
- Unit tests (Vitest), end-to-end tests (Playwright) and GitHub Actions CI.
- Search tags for every icon (from the Figma Icon List), shown on icon pages and used by search.
- Download all: every icon as SVG and 512px PNG in one ZIP, in a white and a black version.
- Version chip next to the logo with the release date ("Released 2 days ago").
- Automated icon geometry audit and WCAG 2.1 AA accessibility checks in CI. Secondary text color darkened
  (light) and lightened (dark) to meet contrast, and code blocks are keyboard-focusable.
- Bundle ("add to cart"): add icons one by one, each in its own style and color, then download them together as
  `lite-icons-bundle.zip` (SVG + 512px PNG, README, license). Kept in the browser only, up to 300 icons.
- npm packages: `lite-icons` (SVG data for plain JavaScript and any framework, with `toSvg` and `createSvgElement`)
  and `lite-icons-react` (`HeartIcon`, `HeartSolidIcon`, `HeartTwotoneIcon` for every icon). Per-style entry
  points, tree-shakable ESM and CommonJS with TypeScript types.
- Packages page (`/packages`) with the packages and tools, Get started / Explore buttons on the home page, and a
  simpler Open Graph image.
- Private `/stats` page (password, not indexed): anonymous counts of copies, downloads, bundles, Download all and
  searches with no results, stored in Upstash Redis and refreshed live every 15 seconds. Skipped for visitors with
  Do Not Track or Global Privacy Control.
- Hamburger menu below 1080px with every page, so nothing needs a scroll to the footer; Bundle and Download all
  become icons with tooltips there.
- "Support this" link to PayPal (paypal.me) in the header, menu and footer.
- Switching theme is instant, without the color flicker from every element animating at once.
- Favicon follows the device color scheme: the dark logo on light systems and the light logo on dark ones.
- The theme button shows a "Dark mode" / "Light mode" tooltip on hover, like the version chip.
- Anonymous, cookieless page views and Core Web Vitals with Vercel Web Analytics and Speed Insights.

### Icon review (30 Nov 2026)

- Removed Chat Circles: it overflowed the 24px area in the Figma source.
- Arrow icons in Stroke and Twotone were 0.5px off-center; eight more icons (Store, Airplay, Presentation,
  Currency IDR, Share, Battery Warning, File Arrow Down, Arrow Down) now line up across all three styles.
- Solid and Twotone versions of 27 icons now have proper fills: Hand (8 icons), Drop, Headphone, Headset, Ear,
  Hearing Aid, Umbrella, Umbrella Simple, Dharma Wheel, Prohibit, Thumb Up/Down, Megaphone (2), Rabbit,
  Marker/Pencil/Highlighter Circle, Smiley Sticker and Baseball.
- Redrawn Turtle, Scarf, Hands Clapping and Hands Praying.
- Renamed icons: Multiple → Multiply, Arrow/Arrows/Clock Clockwise Counter → Counter Clockwise, TShirt → T-Shirt,
  Text H One/Two/Three → Text H1/H2/H3. Currency and crypto codes are now uppercase (Currency USD).
- Swapped the names of Quotes Left/Right and Chart Bar Horizontal/Vertical to match their shapes.
- Cloud Warning and Excavator are re-centered; Map Twotone no longer has a white layer.

Full review notes: `docs/history/ICON-FIX-POOL.md`.
