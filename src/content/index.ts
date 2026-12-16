import type { MDXContent } from "mdx/types";

/**
 * The MDX file of every ready page in `nav.ts`, loaded only when its page is built. Explicit imports keep each page
 * its own chunk; a unit test checks that this list, `ready` in nav.ts and the files on disk always agree.
 */
export const CONTENT: Record<string, () => Promise<{ default: MDXContent }>> = {
  "docs/overview": () => import("./docs/overview.mdx"),
  "docs/styles": () => import("./docs/styles.mdx"),
  "docs/size-and-color": () => import("./docs/size-and-color.mdx"),
  "docs/react": () => import("./docs/react.mdx"),
  "docs/svg": () => import("./docs/svg.mdx"),
  "docs/javascript": () => import("./docs/javascript.mdx"),
  "docs/frameworks": () => import("./docs/frameworks.mdx"),
  "docs/shortcuts": () => import("./docs/shortcuts.mdx"),
  "docs/bundle": () => import("./docs/bundle.mdx"),
  "docs/categories": () => import("./docs/categories.mdx"),
  "docs/accessibility": () => import("./docs/accessibility.mdx"),
  "docs/faq": () => import("./docs/faq.mdx"),
  "pages/license": () => import("./pages/license.mdx"),
  "pages/terms": () => import("./pages/terms.mdx"),
  "pages/privacy": () => import("./pages/privacy.mdx"),
  "pages/changelog": () => import("./pages/changelog.mdx"),
};
