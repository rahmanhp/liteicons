/** Site-wide facts. New names use the `liteds` prefix (npm `@liteds/*`, storage keys `liteds:`). */
export const SITE = {
  name: "Lite Icons",
  url: "https://liteicons.vercel.app",
  author: "Rahman Haryanto",
  /** BCP 47 language of the site: English only for now. */
  locale: "en-US",
  lang: "en",
  version: "0.0.3",
  /** Date of the latest push to `main` (YYYY-MM-DD, Asia/Jakarta). Updated on every release; see DEVELOPMENT.md. */
  releaseDate: "2026-12-24",
  /** "Support" link (PayPal.me, so no email address is published). */
  supportUrl: "https://paypal.me/rahmanhape",
  /**
   * Feedback goes to the Issues and Discussions of this product's own GitHub repo. `issues` opens the
   * form picker (bug, suggestion, requests); `discussions` is for questions and ideas; `iconRequest` is the
   * Request an icon form.
   */
  feedback: {
    issues: "https://github.com/rahmanhp/liteicons/issues/new/choose",
    discussions: "https://github.com/rahmanhp/liteicons/discussions",
    bug: "https://github.com/rahmanhp/liteicons/issues/new?template=bug.yml",
    questions: "https://github.com/rahmanhp/liteicons/discussions/categories/q-a",
    ideas: "https://github.com/rahmanhp/liteicons/discussions/categories/ideas",
    iconRequest: "https://github.com/rahmanhp/liteicons/issues/new?template=icon-request.yml",
  },
  /** The Lite Icons plugin on Figma Community. */
  figmaPluginUrl: "https://www.figma.com/community/plugin/1709631631139769940",
  /**
   * Whether the plugin has passed Figma's review. Until then its page is private, so the site links to its docs page
   * and marks it "Coming soon" instead.
   */
  figmaPluginLive: false,
  repo: "https://github.com/rahmanhp/liteicons",
  /** Every icon as Figma components (Style variant), on Figma Community. */
  figmaFileUrl: "https://www.figma.com/community/file/1709892085085750842/lite-icons",
  /** The other members of the Lite ecosystem. `null` until that site is live. */
  ecosystem: {
    lite: "https://litedesignsystem.vercel.app",
    liteFonts: "https://litefonts.vercel.app",
    liteLogos: "https://litelogos.vercel.app",
  },
  npm: (name: string) => `https://www.npmjs.com/package/${name}`,
  /** The native packages: Swift Package Manager reads the repo itself, Android is on Maven Central, Windows on NuGet. */
  swiftPackageUrl: "https://github.com/rahmanhp/liteicons",
  mavenUrl: "https://central.sonatype.com/artifact/io.github.rahmanhp/liteds-icons",
  mavenId: "io.github.rahmanhp:liteds-icons",
  nugetUrl: "https://www.nuget.org/packages/LiteDS.Icons",
  cdn: "https://cdn.jsdelivr.net/npm/@liteds/icons",
} as const;

/** The Request an icon form on GitHub, with the icon name (the search, when there is one) filled in. */
export function iconRequestUrl(name = "") {
  const query = name.trim().slice(0, 80);
  if (!query) return SITE.feedback.iconRequest;
  return `${SITE.feedback.iconRequest}&${new URLSearchParams({ title: `[Icon]: ${query}`, name: query })}`;
}

/** Absolute URL for a path on the site ("/" stays the bare origin, like the canonical). */
export function absoluteUrl(path = "/") {
  return path === "/" ? SITE.url : `${SITE.url}${path}`;
}

/** Where "Figma plugin" links go: the plugin once it is live, otherwise its docs page. */
export const FIGMA_PLUGIN_HREF = SITE.figmaPluginLive ? SITE.figmaPluginUrl : "/figma-plugin";
