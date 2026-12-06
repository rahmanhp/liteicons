import type { MetadataRoute } from "next";
import { ICONS } from "@/lib/icons";
import { SITE } from "@/lib/site";

/**
 * Every page and icon page. `lastModified` is the live release's date (`SITE.releaseDate`, set by `release`), so
 * pages only look changed when a release ships, not on every build.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(`${SITE.releaseDate}T00:00:00Z`);
  const pages: MetadataRoute.Sitemap = [
    { url: SITE.url, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE.url}/docs`, lastModified, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE.url}/packages`, lastModified, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE.url}/license`, lastModified, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE.url}/privacy`, lastModified, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE.url}/terms`, lastModified, changeFrequency: "yearly", priority: 0.2 },
  ];
  return [
    ...pages,
    ...ICONS.map((icon) => ({
      url: `${SITE.url}/icons/${icon.slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
