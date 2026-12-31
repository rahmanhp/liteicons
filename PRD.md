# Project Requirements Document — Lite Icons

## 1. Overview

Lite Icons is a free icon set — 1,293 icons in three styles (Stroke, Solid, Twotone) across 34 categories, drawn on
a 24px grid — with a website to browse, customize and download them, npm packages for seven frameworks, a Figma
plugin and a Figma Community file. The repo is public but not open source, by a single author (Rahman HP). The icons are
free for personal and commercial use with credit under the Lite Icons License; they may not be resold.

## 2. Tech Stack

| Aspect | Choice |
|---|---|
| Framework | Next.js (App Router) + TypeScript |
| Styling | Lite: `@liteds/css` (tokens, Tailwind CSS v4 utilities) and `@liteds/react` components, Lite Fonts (`@liteds/fonts`) |
| Theming | Lite Light and Dark, following the device until the visitor picks one (`liteds:theme`) |
| Icon source | Figma (Rahman HP › ⤷ Lite Icons) → `icons/` (SVG, manifest, tags) |
| Data | Static JSON in `public/data/` (built from `icons/`); bundle and theme in LocalStorage; docs and legal pages in MDX at build time |
| Packages | npm: `@liteds/icons`, `@liteds/icons-react`, `-vue`, `-svelte`, `-astro`, `-react-native`, `-angular` |
| Testing | Vitest (unit), Playwright + axe-core (end-to-end, accessibility) |
| Hosting | Vercel (project `liteicons`; liteicons.vercel.app), static export |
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

### 5.1 Home and icon browser (`/`, `/icons`)
- Home: hero with Browse icons and Get started, a sample card, stats, packages and the Lite ecosystem.
- `/icons`: search by name and tags (typo-tolerant), filter by category, pick style, size and color, grid or list.
- Details panel (a bottom sheet on small screens): preview, copy SVG or JSX, React / SVG / Data URI code,
  download SVG and PNG, add to bundle.
- Keyboard navigation (`/`, arrows, Escape), shareable URLs (`?q=`, `?icon=`, style, category, size, color); the
  old `/?q=` links redirect to `/icons`.

### 5.2 Icon pages
- A static page for every icon (`/icons/<slug>`) with all three styles, size and color, copy and download,
  tags and more icons from its category.
- In use: the icon in a small screen, in four places, with code for Web, iOS, iPadOS and macOS, Android, Windows and React
  Native; Copy prompt, Copy code, Copy page, Open in an AI tool, copy link; install steps; Previous and Next.

### 5.3 Downloads
- **Download all:** every icon in every style as SVG and 512px PNG, in a black and a white ZIP.
- **Bundle:** pick icons one by one, each in its own style and color, then download one ZIP (up to 300 icons,
  kept in the browser).

### 5.4 Setup and Download (`/setup/<platform>`, `/download`)
- Setup: one page per platform (Web, Apple, Android, Windows, React Native), and one per framework at `/setup/web/<framework>`.
  The platform picked last is remembered.
- Download: the ZIP files, every package, and SVGs from the CDN (jsDelivr).
- The Figma plugin shows "Coming soon" until Figma has approved it.

### 5.5 Documentation and legal
- Content pages in MDX with a sidebar, pager and search, at short addresses: Get Started (styles, size and color, accessibility,
  Figma plugin, download), Tools (bundle, shortcuts, categories), Resources (FAQ, changelog), Support, and Legal (Lite Icons
  License, terms, privacy and cookies). Every section has its own page. The map is in [docs/LITE-ICONS.md](docs/LITE-ICONS.md).

### 5.6 Site chrome
- Header on every page: Lite Icons logo, Icons, Get Started, Tools, Resources, search with `⌘K` / `Ctrl K`, theme toggle, Download;
  a menu on small screens. Bundle and Download all live on `/icons`.
- Footer with Explore, Resources, Lite ecosystem and Legal, and "© <year> Lite Icons · Created by Rahman Haryanto".

### 5.7 npm packages
- Same icon names and props everywhere (`HeartStrokeIcon`, `HeartSolidIcon`, `HeartTwotoneIcon`, as in Figma; per-style entries drop the style; `size`, `color`,
  `title`), per-style entries, tree-shakable, typed, with `icons.json` metadata.

### 5.8 Native packages
- Swift (`LiteDSIcons`, Swift Package Manager), Android (`io.github.rahmanhp:liteds-icons`, Jetpack Compose) and Windows
  (`LiteDS.Icons`, WinUI 3): the same names, options and defaults as npm (style, size, color, second color, title), an
  `all` list with metadata, and unused icons dropped from release builds.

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
- Other packages (Flutter, VS Code / Open VSX extensions).

## 8. Versioning

- Website, npm and native packages share one version. 0.0.0 was the first full release (Dec 18, 2026); 0.0.1 added the
  Figma plugin and file and the framework packages (Dec 3, 2026). See [CHANGELOG.md](CHANGELOG.md).
