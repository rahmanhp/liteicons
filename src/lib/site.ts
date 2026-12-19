/** Site-wide facts. New names use the `liteds` prefix (npm `@liteds/*`, storage keys `liteds:`). */
export const SITE = {
  name: "Lite Icons",
  url: "https://liteicons.vercel.app",
  author: "Rahman Haryanto",
  /** BCP 47 language of the site: English only for now. */
  locale: "en-US",
  lang: "en",
  version: "0.0.1",
  /** Date of the latest push to `main` (YYYY-MM-DD, Asia/Jakarta). Updated on every release; see DEVELOPMENT.md. */
  releaseDate: "2026-12-19",
  /** "Support" link (PayPal.me, so no email address is published). */
  supportUrl: "https://paypal.me/rahmanhape",
  /**
   * Lite Feedback, the public feedback repo for the whole ecosystem (the code repo is private). `issues` opens the
   * form picker (bug, suggestion, requests); `discussions` is for questions and ideas; `iconRequest` is the
   * Request an icon form.
   */
  feedback: {
    issues: "https://github.com/rahmanhp/litefeedback/issues/new/choose",
    discussions: "https://github.com/rahmanhp/litefeedback/discussions",
    iconRequest: "https://github.com/rahmanhp/litefeedback/issues/new?template=icon-request.yml",
  },
  /** The Lite Icons plugin on Figma Community. */
  figmaPluginUrl: "https://www.figma.com/community/plugin/1709631631139769940",
  /**
   * Whether the plugin has passed Figma's review. Until then its page is private, so the site links to the plugin card
   * on /packages (marked "Coming soon") instead. Switched on with the 0.0.0 release.
   */
  figmaPluginLive: false,
  /** Every icon as Figma components (Style variant), on Figma Community. */
  figmaFileUrl: "https://www.figma.com/community/file/1709892085085750842/lite-icons",
  /** The other members of the Lite ecosystem. `null` until that site is live. */
  ecosystem: {
    lite: "https://litedesignsystem.vercel.app",
    liteLogos: "https://litelogos.vercel.app",
  },
  npm: (name: string) => `https://www.npmjs.com/package/${name}`,
  cdn: "https://cdn.jsdelivr.net/npm/@liteds/icons",
} as const;

/** The Request an icon form on Lite Feedback, with the icon name (the search, when there is one) filled in. */
export function iconRequestUrl(name = "") {
  const query = name.trim().slice(0, 80);
  if (!query) return SITE.feedback.iconRequest;
  return `${SITE.feedback.iconRequest}&${new URLSearchParams({ title: `[Icon]: ${query}`, name: query })}`;
}

/** Absolute URL for a path on the site ("/" stays the bare origin, like the canonical). */
export function absoluteUrl(path = "/") {
  return path === "/" ? SITE.url : `${SITE.url}${path}`;
}

/** Where "Figma plugin" links go: the plugin once it is live, otherwise its card on the Packages page. */
export const FIGMA_PLUGIN_HREF = SITE.figmaPluginLive ? SITE.figmaPluginUrl : "/packages#figma-plugin";
