# Project Requirements Document — Lite Icons

## 1. Overview

Lite Icons is a free icon set — 1,253 icons in three styles (Stroke, Solid, Twotone) across 34 categories, drawn on
a 24px grid — with a website to browse, customize and download them, npm packages for seven frameworks, a Figma
plugin and a Figma Community file. It is a closed-source project by a single author (Rahman HP). The icons are
free for personal and commercial use with credit under the Lite Icons License; they may not be resold.

## 2. Tech Stack

| Aspect | Choice |
|---|---|
| Framework | Next.js (App Router) + TypeScript |
| Styling | Tailwind CSS v4, tokens in `src/app/globals.css` |
| Theming | Light and dark, following the device until the visitor picks one |
| Icon source | Figma (Rahman HP › ⤷ Lite Icons) → `icons/` (SVG, manifest, tags) |
| Data | Static JSON in `public/data/` (built from `icons/`); bundle and theme in LocalStorage |
| Stats | Upstash Redis (anonymous counts, private `/stats`) |
| Packages | npm: `@liteds/icons`, `@liteds/icons-react`, `-vue`, `-svelte`, `-astro`, `-react-native`, `-angular` |
| Testing | Vitest (unit), Playwright + axe-core (end-to-end, accessibility) |
| Hosting | Vercel (project `liteicons`; liteicons.vercel.app) |
| Analytics | Vercel Web Analytics and Speed Insights |
| Design | Figma |

## 3. Goals

- Give designers and developers a clean, consistent, free icon set that is easy to find, customize and use.
- Make every icon reachable in the tools people use: the website (SVG, PNG, React), npm, Figma.
- Keep the site fast, accessible (WCAG 2.1 AA) and well indexed.

## 4. Users

- **Designers:** browse and download icons, use the Figma plugin or the Figma Community file.
- **Developers:** copy SVG or React code, install an npm package for their framework.

## 5. Features

### 5.1 Icon browser (home)
- Search by name and tags (typo-tolerant), filter by category, pick style, size and color.
- Icon detail panel: preview, copy SVG or React, download SVG and 512px PNG, add to bundle.
- Keyboard navigation, shareable URLs (`?q=`, `?icon=`, style, category).
- Hero with Get started (Docs) and Explore icons.

### 5.2 Icon pages
- A static page for every icon (`/icons/<slug>`) with all three styles, tags and code.

### 5.3 Downloads
- **Download all:** every icon in every style as SVG and 512px PNG, in a black and a white ZIP.
- **Bundle:** pick icons one by one, each in its own style and color, then download one ZIP (up to 300 icons,
  kept in the browser).

### 5.4 Packages & tools (`/packages`)
- Cards for the npm packages, Download all, Bundle, Figma plugin and Figma file.
- Live status, checked hourly: a package not yet on npm shows "Coming soon"; the plugin shows "In review" until
  Figma has approved it.

### 5.5 Documentation and legal
- Docs: getting started, styles, SVG, JavaScript, React, other frameworks, size and color, accessibility,
  shortcuts, categories, FAQ, changelog.
- License (Lite Icons License), Terms of use, Privacy & cookies.

### 5.6 Site chrome
- Header with version chip (release date tooltip), Icons, Docs, Packages, License, Support (PayPal), Bundle,
  Download all and theme toggle; a menu below 1080px.
- Footer with product and legal links and "© <year> Lite Icons · Created by Rahman Haryanto".

### 5.7 Private stats (`/stats`)
- Password-protected dashboard of anonymous counts (copies, downloads, bundles, Download all, searches with no
  results), refreshed every 15 seconds. Skipped for visitors with Do Not Track or Global Privacy Control.

### 5.8 npm packages
- Same icon names and props everywhere (`HeartIcon`, `HeartSolidIcon`, `HeartTwotoneIcon`; `size`, `color`,
  `title`), per-style entries, tree-shakable, typed, with `icons.json` metadata.

### 5.9 Figma
- Plugin: search, pick style, size and color, click or drag to insert editable vectors (Figma and FigJam).
- Community file: every icon as a component with a Style variant, grouped by category, with a cover, a getting
  started page and a categories table.

## 6. Non-functional requirements

- **Performance:** static pages, lazy-loaded style data, small JS on the home page.
- **Accessibility:** WCAG 2.1 AA, checked with axe in CI; keyboard access everywhere; visible focus.
- **SEO:** metadata and canonical URLs per page, sitemap, robots, Open Graph image, JSON-LD.
- **Privacy:** no cookies for tracking; anonymous counts only; personal email never published.
- **Responsive:** checked at 1440, 1080/1079 (header breakpoint), 768 and 375px, light and dark.

## 7. Out of scope (for now)

- Icon requests and user accounts.
- Non-npm packages (Flutter, Jetpack Compose, VS Code / Open VSX extensions).

## 8. Versioning

- Website and npm packages share one version. 0.0.0 was the first full release (Dec 1, 2026); 0.0.1 added the
  Figma plugin and file and the framework packages (Dec 3, 2026). See [CHANGELOG.md](CHANGELOG.md).
