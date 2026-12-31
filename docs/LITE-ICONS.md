# Lite Icons: plan and decisions

What is decided and how the site is put together. Read this first in a new session; [PRD.md](../PRD.md) holds the
requirements, and [WEBSITE-STANDARD.md](https://github.com/rahmanhp/lite/blob/dev/docs/WEBSITE-STANDARD.md) of `lite` how every
site of the ecosystem looks and behaves. This file notes only what is Lite Icons' own.

## Decided

- **Ecosystem order:** Lite Design System, Lite Fonts, Lite Icons, Lite Logos, everywhere.
- **Header:** Icons, Get Started, Tools, Resources, on every page. Support and Legal are in the sidebar and the footer. No GitHub
  link in the footer.
- **`/icons` keeps its own sidebar.** It filters (style and category); it is not the docs sidebar.
- **Addresses:** short, never `/docs/...`. `/packages` is gone: how to install is `/setup/<platform>`, with a page per framework
  at `/setup/web/<framework>`; the ZIP files and the CDN are on `/download`.
- **Icon drawings** come from Figma and change only with Rahman's approval of the drawing. The 40 icons of
  0.0.3 were drawn in code and approved by him (31 Dec 2026); they still have to be added to the Figma files.
- **Versions:** the site and all packages share one number. 0.0.3 = this site, the native packages and 40 new icons; animated
  icons come in 0.0.4.

## Site map

| Address | What |
| --- | --- |
| `/icons`, `/icons/<slug>` | The browser, and one page per icon |
| `/get-started`, `/styles`, `/size-and-color`, `/accessibility`, `/figma-plugin`, `/download` | Get Started |
| `/setup/web` (and `/setup/web/<framework>`), `/setup/apple`, `/setup/android`, `/setup/windows`, `/setup/react-native` | Setup |
| `/tools`, `/bundle`, `/shortcuts`, `/categories` | Tools |
| `/resources`, `/faq`, `/changelog` | Resources |
| `/support` | Help, bugs, requests, security, PayPal |
| `/legal`, `/legal/license`, `/legal/terms`, `/legal/privacy` | Legal |

## Icon pages

Top to bottom: the tool (preview, style, size, color, copy, download), In use (platform tabs, a small screen with the icon in four
places, code), Install, Prompt, more icons of the category, Previous and Next within the category.

- The example screen is the same for every icon: `src/components/icons/icon-in-use.tsx`, texts in `src/content/icon-page.ts`.
- Code and prompts per platform come from `src/lib/icon-code.ts`. Colors are added once at build time by `scripts/icon-code.ts`
  into `src/generated/icon-code.ts`, with a placeholder for the name, so the pages stay small.

## Where things live

- Navigation: `src/content/nav.ts` (sidebar, search, pager, footer, sitemap). Texts: `src/content/`.
- The moving rows on Home (`src/components/home/icon-rows.tsx`) are the one exception to "no motion on Home". Each visit takes 22
  icons at random from the list in `src/lib/home-icons.ts`; the middle row goes the other way.
  Every tile shows the name in a tooltip and leads to its icon; Tab goes through the first row only, because all rows show the same icons.
- `/icons` draws icons 24px larger than the picked size, so they are easy to tell apart. Copies and downloads keep the size.
- Home's What's new: versions and dates from `CHANGELOG.md`, words from `src/content/whats-new.ts`.
- Scroll bars: `src/lib/scroll-bars.ts`, the same file as in `lite`; the Figma plugin uses it too.
- Figma plugin: `figma-plugin/src/` → `npm run plugin:build` (see its README).
