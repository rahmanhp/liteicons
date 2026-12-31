import type { PlatformId } from "@/lib/platforms";

/**
 * The site's one nav tree. `label` is the sidebar text, `title` the H1 (falls back to `label`) and `description` the
 * lead and meta description. `ready: true` marks a page whose MDX file exists (`docs/<slug>.mdx`, `setup/<slug>.mdx`,
 * `setup/web/<slug>.mdx` or `pages/<slug>.mdx`); only ready pages are linked, so the site never links to a missing page.
 * The header, sidebar, search, pager, footer and sitemap all read this tree.
 */
export type NavPage = {
  slug: string;
  label: string;
  title?: string;
  description: string;
  ready?: boolean;
  /** A page without a file in `docs/` (such as the icon browser or Download) that is listed in the sidebar. */
  href?: string;
  /** The page of the section itself, first in every section: the name in the sidebar, the header and the breadcrumb opens it. */
  lead?: boolean;
};

/** `slug` picks the icon of a group. Every group starts with its `lead` page. */
export type NavGroup = { slug: string; label: string; pages: NavPage[] };

/** The sections, in sidebar order. Every page is at `/<slug>`, without a `/docs` in front; `vercel.json` leads the old links there. The setup of the picked platform (SETUP) sits after Get Started. */
export const DOCS: NavGroup[] = [
  {
    slug: "icons",
    label: "Icons",
    pages: [{ slug: "icons", label: "Icons", description: "", ready: true, href: "/icons", lead: true }],
  },
  {
    slug: "start",
    label: "Get Started",
    pages: [
      {
        slug: "get-started",
        label: "Get Started",
        title: "Get started with Lite Icons",
        description: "Lite Icons are 1,293 free icons in three styles, drawn on a 24px grid. Use them as components, as plain SVG files, in an app or straight from Figma.",
        ready: true,
        lead: true,
      },
      { slug: "styles", label: "Styles", description: "Stroke, Solid and Twotone share one set of keylines. Pick the style by what the icon has to do.", ready: true },
      { slug: "size-and-color", label: "Size & color", description: "Icons follow the text color around them and take any size. Keep them on the 4px grid.", ready: true },
      { slug: "accessibility", label: "Accessibility", description: "Icons that carry meaning need a name; decorative icons stay hidden.", ready: true },
      { slug: "figma-plugin", label: "Figma plugin", description: "Search every icon inside Figma and place it on the canvas as a clean vector, in the style and size you pick.", ready: true },
      { slug: "download", label: "Download", description: "", ready: true, href: "/download" },
    ],
  },
  {
    slug: "tools",
    label: "Tools",
    pages: [
      { slug: "tools", label: "Tools", description: "Find, collect and share icons on this site: bundles, shortcuts, links to a view, and categories.", ready: true, lead: true },
      { slug: "bundle", label: "Bundle", description: "Collect icons one by one, each in its own style and color, and download them as one ZIP.", ready: true },
      { slug: "shortcuts", label: "Shortcuts & URLs", description: "Keyboard shortcuts for the icon browser, and URLs that open it in the view you share.", ready: true },
      { slug: "categories", label: "Categories", description: "Icons are grouped by what they mean, so you find the right one faster.", ready: true },
    ],
  },
  {
    slug: "resources",
    label: "Resources",
    pages: [
      { slug: "resources", label: "Resources", description: "Everything around the icons: common questions, every release, the Figma file and the rest of the Lite ecosystem.", ready: true, lead: true },
      { slug: "faq", label: "FAQ", title: "Questions and answers", description: "Licensing, Figma, requests and the rest of the Lite ecosystem.", ready: true },
      { slug: "changelog", label: "Changelog", description: "", ready: true, href: "/changelog" },
    ],
  },
  {
    slug: "support",
    label: "Support",
    pages: [{ slug: "support", label: "Support", description: "Request an icon, report a bug, ask a question or help Lite grow.", ready: true, lead: true }],
  },
  {
    slug: "legal",
    label: "Legal",
    pages: [
      { slug: "legal", label: "Legal", description: "How you can use Lite Icons, the terms of the site and what happens with your data, in plain words.", ready: true, lead: true },
      { slug: "license", label: "License", description: "", ready: true, href: "/legal/license" },
      { slug: "terms", label: "Terms of use", description: "", ready: true, href: "/legal/terms" },
      { slug: "privacy", label: "Privacy & cookies", description: "", ready: true, href: "/legal/privacy" },
    ],
  },
];

/** The setup page of each platform: `/setup/<platform>`. The sidebar lists the one of the picked platform. */
export const SETUP: (NavPage & { slug: PlatformId })[] = [
  { slug: "web", label: "Setup", title: "Web setup", description: "Add Lite Icons to a website: a package for your framework, plain JavaScript, or SVG files without a package.", ready: true },
  { slug: "apple", label: "Setup", title: "iOS, iPadOS, and macOS setup", description: "A Swift package with a SwiftUI view for every icon, and template images for UIKit and AppKit.", ready: true },
  { slug: "android", label: "Setup", title: "Android setup", description: "A Jetpack Compose library with every icon and style, from Maven Central. It works with or without Material.", ready: true },
  { slug: "windows", label: "Setup", title: "Windows setup", description: "A WinUI 3 control for every icon and style, from NuGet.", ready: true },
  { slug: "react-native", label: "Setup", title: "React Native and Expo setup", description: "Native components for iOS and Android, drawn with react-native-svg.", ready: true },
];

/** The ways to use the icons on the web, each at `/setup/web/<slug>` and listed under Setup when the platform is Web. */
export const WEB_SETUP: NavPage[] = [
  { slug: "react", label: "React", title: "Using React", description: "One component per icon and style, so your bundle only gets the icons you use.", ready: true },
  { slug: "vue", label: "Vue", title: "Using Vue", description: "Vue 3 components for every icon and style, rendered as inline SVG.", ready: true },
  { slug: "svelte", label: "Svelte", title: "Using Svelte", description: "Svelte components for every icon and style, rendered as inline SVG.", ready: true },
  { slug: "astro", label: "Astro", title: "Using Astro", description: "Astro components that render plain SVG on the server, with no client JavaScript.", ready: true },
  { slug: "angular", label: "Angular", title: "Using Angular", description: "A standalone <lite-icon> component plus the icon data. Import only the icons you use.", ready: true },
  { slug: "javascript", label: "JavaScript", title: "Using JavaScript", description: "Plain JavaScript for any framework: icon data with helpers that turn it into markup or a DOM element.", ready: true },
  { slug: "svg", label: "SVG", title: "Using SVG", description: "Every icon is also a plain SVG file, 3,879 in all. Copy it, download it, or link to it on the CDN.", ready: true },
];

/** Site pages. Their address and section are in DOCS, where they are listed by `slug`. */
export const PAGES: NavPage[] = [
  { slug: "download", label: "Download", description: "Every icon in one ZIP with SVG and PNG files, the CDN, the Figma file, and a package for the web, iOS, Android, Windows and React Native.", ready: true },
  { slug: "license", label: "License", title: "Lite Icons License", description: "Lite Icons are free for personal and commercial work. Use them in apps, sites, slides and print, and change them as much as you like.", ready: true },
  { slug: "terms", label: "Terms of use", description: "These terms cover the Lite Icons website. The icons themselves are covered by the Lite Icons License.", ready: true },
  { slug: "privacy", label: "Privacy & cookies", description: "Lite Icons collects as little as possible: no account, no ads and no tracking cookies.", ready: true },
  { slug: "changelog", label: "Changelog", description: "What changed in Lite Icons, newest first. Versions follow Semantic Versioning.", ready: true },
];
