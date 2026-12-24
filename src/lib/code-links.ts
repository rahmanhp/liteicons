import { hrefOf } from "@/lib/nav";

/**
 * Inline code in the docs that links to where it is documented: each package to its page, and the icon data
 * (`heartStrokeIcon`) and its helpers to the JavaScript page. Component names stay plain, because every framework page
 * documents its own. Matched on the whole code text, so write the name alone (`@liteds/icons-react`) to get the link.
 * Pages that are not ready are never linked (`hrefOf`).
 */
const CODE_LINKS: Record<string, string> = {
  "@liteds/icons": "javascript",
  "@liteds/icons-react": "react",
  "@liteds/icons-vue": "vue",
  "@liteds/icons-react-native": "react-native",
  "@liteds/icons-svelte": "svelte",
  "@liteds/icons-astro": "astro",
  "@liteds/icons-angular": "angular",
  LiteDSIcons: "swift",
  "io.github.rahmanhp:liteds-icons": "android",
  "LiteDS.Icons": "windows",
  heartStrokeIcon: "javascript",
  heartSolidIcon: "javascript",
  heartTwotoneIcon: "javascript",
  toSvg: "javascript",
  createSvgElement: "javascript",
};

/** Where an inline code text links to, or `null`; a page never links to itself. */
export function codeHref(text: string, currentHref?: string) {
  const slug = CODE_LINKS[text];
  const href = slug === undefined ? null : hrefOf(slug);
  return href && href !== currentHref ? href : null;
}
