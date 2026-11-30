# Changelog

All notable changes to Lite Icons. The format follows [Keep a Changelog](https://keepachangelog.com/),
and versions follow [Semantic Versioning](https://semver.org/).

The current version is **0.0.0**, the first public release. Later version numbers are decided per release.

## [0.0.0] — 2026-11-30

First public release.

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
- Favicon follows the theme: the dark logo on the light theme and the light logo on the dark theme.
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
