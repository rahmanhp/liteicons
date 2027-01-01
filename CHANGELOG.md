# Changelog

All notable changes to Lite Icons. The format follows [Keep a Changelog](https://keepachangelog.com/),
and versions follow [Semantic Versioning](https://semver.org/).

The current version is **0.0.3**. The date is the push to `main` (Asia/Jakarta).

## [0.0.3] — 2027-01-01

### Added

- 40 new icons, 1,293 in total, each in Stroke, Solid and Twotone: AI (Agent, Brain Circuit and six with a sparkle),
  developers (Webhook, Container, Kanban, Regex), layouts, shopping, security, devices and the environment.
- Lite Icons for Swift: a Swift package for iOS, iPadOS, macOS, tvOS, watchOS and visionOS, with `LiteIconView` for
  SwiftUI and template images for UIKit and AppKit.
- Lite Icons for Android: a Jetpack Compose library on Maven Central (`io.github.rahmanhp:liteds-icons`).
- Lite Icons for Windows: a WinUI 3 control on NuGet (`LiteDS.Icons`).
- One setup page per platform (Web, Apple, Android, Windows, React Native) and per web framework. The site remembers
  the platform you pick.
- Every icon page shows the icon in real use, with code for each platform, a prompt for AI agents, Copy page and
  Open in Claude, ChatGPT, Cursor or v0.
- A Download page with the ZIP files, all packages and the CDN.
- A page for every section: Get Started, Tools, Resources, Support and Legal.
- A docs page for the Figma plugin, which is coming soon.
- Links to Lite Fonts in the footer, the docs sidebar and the Lite ecosystem section on Home.

### Changed

- The Lite Icons License covers the code of the Swift, Android and Windows packages, like the npm ones.
- The Lite Icons logo is drawn in Lite Sans.
- Icons on `/icons` are larger and come in sections by category, and
  the category you are looking at is marked in the list.
- Categories are listed from A to Z, on the site and in the Figma plugin.
- Home shows moving rows of icons in all three styles, with other icons on every visit. Pick one
  to open its page.
- The menu shows Icons, Get Started, Tools and Resources on every page.
- Addresses are shorter: `/docs/styles` is now `/styles`, the framework guides are under `/setup`, and Packages
  became Setup and Download. Old links lead to the new pages.
- The site is set in Lite Sans and Lite Mono, with thin scroll bars that show only while you scroll.

### Fixed

- Some phones and tablets still opened the keyboard together with search or the menu.

## [0.0.2] — 2026-12-24

### Added

- Install commands in the docs come in tabs for npm, pnpm, yarn and bun, and remember the one you pick on every page.
- Every docs page has Ask in Discussions beside Give feedback, which now opens a form on GitHub.
- Package names and the icon data in the docs link to the page that explains them.

### Changed

- The License page says what the Lite Icons License asks: free for personal and commercial work, credit once, no
  reselling.
- Request an icon opens the icon request form on GitHub, with your search filled in.
- The docs sidebar opens only the section you are in, and the Lite ecosystem links, as on Lite.

### Fixed

- Tabs and the search field no longer draw a blue ring or a gray tint when clicked or focused.
- Inline code in the docs wraps on small screens instead of running off the page.
- Safari on iPhone and iPad, home screens and older browsers show the Lite Icons icon instead of an old or blank one.

## [0.0.1] — 2026-12-19

### Fixed

- On phones, search and the menu no longer open the keyboard by themselves, keyboard shortcut hints are hidden, and
  search results with a second line no longer overlap.

## [0.0.0] — 2026-12-18

The first release of Lite Icons as part of the Lite Design System.

### Added

- 1,253 icons in Solid, Stroke and Twotone, drawn on a 24px grid, in 34 categories.
- A new Home and an icon browser at `/icons`: Style and Categories on the left, search, size and color on top,
  Grid or List, and a panel for the picked icon with Copy SVG, Copy JSX, code as React, SVG or a data URI, and
  downloads as SVG or PNG. The heading, search and filters stay on screen while only the icons scroll. Every view
  lives in the URL, so it can be shared; old links to `/?q=…` open `/icons`.
- A page for every icon with its three styles, size and color, downloads up to PNG 4x, how to use it in React,
  SVG and JavaScript, and more icons from its category.
- Bundles: collect icons one by one, each in its own style and color, and download them as one ZIP. Download all
  gives every icon in one ZIP, in black or white.
- Docs in sixteen pages, with one page for each npm package, a sidebar and search (⌘K or Ctrl+K) over icons and
  pages, plus Packages, License, Terms, Privacy and this Changelog. The header shows the version and, on hover or
  tap, the date of the last release. Every docs page has Copy page, to paste it as Markdown into notes or an AI
  chat.
- npm packages `@liteds/icons`, `@liteds/icons-react`, `-vue`, `-svelte`, `-astro`, `-react-native` and
  `-angular`, with the same icon names and props. Every name says its style, as in Figma: `HeartStrokeIcon`,
  `HeartSolidIcon`, `HeartTwotoneIcon` (and `heartStrokeIcon` … in `@liteds/icons`). Twotone icons take
  `secondaryColor` for their second tone. `@liteds/icons` also ships every icon as an SVG file, so the CDN
  link `cdn.jsdelivr.net/npm/@liteds/icons/stroke/heart.svg` works.
- The Figma Community file with every icon as a component, and the Lite Icons plugin for Figma, which is coming soon.

### Changed

- The site uses the Lite tokens, Manrope and the Lite components, with Light and Dark that follow your system or
  the theme you pick. The favicon is the Lite mark and follows that theme too.
- Bundles saved in your browser before this release move to the new storage key by themselves.

### Removed

- The private stats page and its anonymous counters. The site keeps only Vercel's cookieless analytics.
