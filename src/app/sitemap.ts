import type { MetadataRoute } from "next";
import { ICONS } from "@/lib/icons";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages: MetadataRoute.Sitemap = [
    { url: SITE.url, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE.url}/docs`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE.url}/packages`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE.url}/license`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE.url}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE.url}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];
  return [
    ...pages,
    ...ICONS.map((icon) => ({
      url: `${SITE.url}/icons/${icon.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
