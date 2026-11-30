# Changelog

All notable changes to Lite Icons. The format follows [Keep a Changelog](https://keepachangelog.com/),
and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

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
