/**
 * The site's one nav tree, in the order of the Figma Application page. `label` is the sidebar text, `title` the H1
 * (falls back to `label`) and `description` the lead and meta description. `ready: true` marks a page whose MDX file
 * exists (`docs/<slug>.mdx` or `pages/<slug>.mdx`); only ready pages are linked, so the site never links to a missing
 * page. The sidebar, search, pager, footer and sitemap all read this tree.
 */
export type NavPage = {
  slug: string;
  label: string;
  title?: string;
  description: string;
  ready?: boolean;
  /** A page that lives outside the docs (such as the Changelog) but is listed in the docs sidebar. */
  href?: string;
};

export type NavGroup = { label: string; pages: NavPage[] };

/** Docs: `/docs` (Overview) and `/docs/<slug>`, with the sidebar. */
export const DOCS: NavGroup[] = [
  {
    label: "Getting started",
    pages: [
      {
        slug: "",
        label: "Overview",
        title: "Getting started",
        description:
          "Lite Icons are 1,253 free icons in three styles, drawn on a 24px grid. Use them as React components, as plain SVG files, or straight from Figma.",
        ready: true,
      },
      {
        slug: "styles",
        label: "Styles",
        description: "Stroke, Solid and Twotone share one set of keylines. Pick the style by what the icon has to do.",
        ready: true,
      },
      {
        slug: "size-and-color",
        label: "Size & color",
        description: "Icons follow the text color around them and take any size. Keep them on the 4px grid.",
        ready: true,
      },
      { slug: "svg", label: "SVG", title: "Using SVG", description: "Every icon is also a plain SVG file. Copy it, download it, or link to it on the CDN.", ready: true },
      {
        slug: "figma-plugin",
        label: "Figma plugin",
        description: "Search every icon inside Figma and place it on the canvas as a clean vector, in the style and size you pick.",
        ready: true,
      },
    ],
  },
  {
    label: "Packages",
    pages: [
      {
        slug: "javascript",
        label: "JavaScript",
        title: "Using JavaScript",
        description: "Plain JavaScript for any framework: icon data with helpers that turn it into markup or a DOM element.",
        ready: true,
      },
      {
        slug: "react",
        label: "React",
        title: "Using React",
        description: "One component per icon and style, so your bundle only gets the icons you use.",
        ready: true,
      },
      { slug: "vue", label: "Vue", title: "Using Vue", description: "Vue 3 components for every icon and style, rendered as inline SVG.", ready: true },
      {
        slug: "react-native",
        label: "React Native",
        title: "Using React Native",
        description: "Native components for iOS and Android, drawn with react-native-svg.",
        ready: true,
      },
      { slug: "svelte", label: "Svelte", title: "Using Svelte", description: "Svelte components for every icon and style, rendered as inline SVG.", ready: true },
      {
        slug: "astro",
        label: "Astro",
        title: "Using Astro",
        description: "Astro components that render plain SVG on the server, with no client JavaScript.",
        ready: true,
      },
      {
        slug: "angular",
        label: "Angular",
        title: "Using Angular",
        description: "A standalone <lite-icon> component plus the icon data. Import only the icons you use.",
        ready: true,
      },
      {
        slug: "swift",
        label: "Swift",
        title: "Using Swift",
        description: "A Swift package for iOS, iPadOS and macOS: a SwiftUI view for every icon, and template images for UIKit and AppKit.",
        ready: true,
      },
      {
        slug: "android",
        label: "Android",
        title: "Using Android",
        description: "A Jetpack Compose library with every icon and style, from Maven Central. It works with or without Material.",
        ready: true,
      },
      {
        slug: "windows",
        label: "Windows",
        title: "Using Windows",
        description: "A WinUI 3 control for every icon and style, from NuGet.",
        ready: true,
      },
    ],
  },
  {
    label: "Tools",
    pages: [
      {
        slug: "shortcuts",
        label: "Shortcuts & URLs",
        description: "Keyboard shortcuts for the icon browser, and URLs that open it in the view you share.",
        ready: true,
      },
      {
        slug: "bundle",
        label: "Bundle",
        description: "Collect icons one by one, each in its own style and color, and download them as one ZIP.",
        ready: true,
      },
      { slug: "categories", label: "Categories", description: "Icons are grouped by what they mean, so you find the right one faster.", ready: true },
    ],
  },
  {
    label: "More",
    pages: [
      { slug: "accessibility", label: "Accessibility", description: "Icons that carry meaning need a name; decorative icons stay hidden.", ready: true },
      { slug: "faq", label: "FAQ", title: "Questions and answers", description: "Licensing, Figma, requests and the rest of the Lite ecosystem.", ready: true },
      { slug: "changelog", label: "Changelog", description: "", ready: true, href: "/changelog" },
    ],
  },
];

/** Site pages: `/<slug>`, without the sidebar. Their pager follows this order. */
export const PAGES: NavPage[] = [
  {
    slug: "packages",
    label: "Packages & tools",
    description:
      "Use Lite Icons the way your project works: React components, plain SVG files, a Figma plugin and library, or one ZIP with everything.",
    ready: true,
  },
  {
    slug: "license",
    label: "License",
    title: "Lite Icons License",
    description:
      "Lite Icons are free for personal and commercial work. Use them in apps, sites, slides and print, and change them as much as you like.",
    ready: true,
  },
  {
    slug: "terms",
    label: "Terms of use",
    description: "These terms cover the Lite Icons website. The icons themselves are covered by the Lite Icons License.",
    ready: true,
  },
  {
    slug: "privacy",
    label: "Privacy & cookies",
    description: "Lite Icons collects as little as possible: no account, no ads and no tracking cookies.",
    ready: true,
  },
  {
    slug: "changelog",
    label: "Changelog",
    description: "What changed in Lite Icons, newest first. Versions follow Semantic Versioning.",
    ready: true,
  },
];
