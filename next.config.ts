import createMDX from "@next/mdx";
import type { NextConfig } from "next";

/** The icon browser moved from `/` to `/icons`: old shared links (`/?q=arrow&style=solid`) keep working. */
const OLD_BROWSER_PARAMS = ["q", "icon", "category", "style", "size", "color"];

const nextConfig: NextConfig = {
  // Docs and legal pages are MDX files compiled at build time into Server Components (no MDX runtime in the browser).
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  async redirects() {
    return OLD_BROWSER_PARAMS.map((key) => ({
      source: "/",
      has: [{ type: "query" as const, key }],
      destination: "/icons",
      permanent: true,
    }));
  },
};

// Plugins are named by package (not imported) so the options stay serializable for Turbopack.
const withMDX = createMDX({
  options: { remarkPlugins: [["remark-gfm"]] },
});

export default withMDX(nextConfig);
