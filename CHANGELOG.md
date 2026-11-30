# Changelog

All notable changes to Lite Icons. The format follows [Keep a Changelog](https://keepachangelog.com/),
and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Changed

- Solid and Twotone versions of 27 icons now have proper fills: Hand (8 icons), Drop, Headphone, Headset, Ear,
  Hearing Aid, Umbrella, Umbrella Simple, Dharma Wheel, Prohibit, Thumb Up/Down, Megaphone (2), Rabbit,
  Marker/Pencil/Highlighter Circle, Smiley Sticker and Baseball.
- Redrawn Turtle, Scarf, Hands Clapping and Hands Praying.
- Renamed icons: Multiple → Multiply, Arrow/Arrows/Clock Clockwise Counter → Counter Clockwise, TShirt → T-Shirt,
  Text H One/Two/Three → Text H1/H2/H3. Currency and crypto codes are now uppercase (Currency USD).
- Swapped the names of Quotes Left/Right and Chart Bar Horizontal/Vertical to match their shapes.
- Cloud Warning and Excavator are re-centered; Map Twotone no longer has a white layer.

### Removed

- Chat Circles icon: it overflowed the 24px area in the Figma source. The library now has 1,253 icons.

### Fixed

- Arrow icons in Stroke and Twotone were 0.5px off-center; eight more icons (Store, Airplay,
  Presentation, Currency IDR, Share, Battery Warning, File Arrow Down, Arrow Down) now line up across
  Solid, Stroke and Twotone. Icons were re-exported from Figma.

## [0.1.0] — 2026-11-30

### Added

- 1,254 icons in Solid, Stroke and Twotone across 34 categories, extracted from Figma.
- Icon browser: search, category filters, style, size and color controls, detail panel with copy as
  SVG or React and SVG/PNG download, keyboard navigation, shareable URLs, light and dark themes.
- A static page for every icon (`/icons/<slug>`).
- Documentation, license (MIT), terms of use, and privacy & cookies pages.
- SEO: per-page metadata, canonical URLs, sitemap, robots, Open Graph image, JSON-LD.
- Unit tests (Vitest), end-to-end tests (Playwright) and GitHub Actions CI.
