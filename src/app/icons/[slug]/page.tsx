import { ArrowRightStrokeIcon } from "@liteds/icons-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@liteds/react/breadcrumb";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@liteds/react/tabs";
import type { Metadata } from "next";
import NextLink from "next/link";
import { notFound } from "next/navigation";
import { Code } from "@/components/docs/code";
import { IconPageTool } from "@/components/icons/icon-page-tool";
import { en as copy } from "@/content/en";
import { CATEGORIES, ICONS, ICON_BY_SLUG, usageSnippets } from "@/lib/icons";
import { readIconBodies } from "@/lib/icons-server";
import { pageSocial } from "@/lib/seo";
import { SITE } from "@/lib/site";

const t = copy.detail;
const TABS = ["react", "svg", "javascript"] as const;

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return ICONS.map((icon) => ({ slug: icon.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const icon = ICON_BY_SLUG.get((await params).slug);
  if (!icon) return {};
  return {
    ...pageSocial(t.title(icon.name), t.description(icon.name, icon.category), `/icons/${icon.slug}`),
    keywords: [icon.name.toLowerCase(), ...(icon.tags ?? [])],
  };
}

const categoryHref = (category: string) => `/icons?category=${encodeURIComponent(category)}`;

/** Figma `Icon detail`: one static page per icon, with the tool on top, How to use and More in its category. */
export default async function IconPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const icon = ICON_BY_SLUG.get(slug);
  if (!icon) notFound();

  const bodies = readIconBodies(slug);
  const snippets = usageSnippets(icon, "stroke", SITE.cdn);
  const related = ICONS.filter((i) => i.category === icon.category && i.slug !== slug).slice(0, 14);
  const total = CATEGORIES.find((c) => c.name === icon.category)?.count ?? 0;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "ImageObject",
      name: `${icon.name} icon`,
      description: t.description(icon.name, icon.category),
      keywords: (icon.tags ?? []).join(", "),
      contentUrl: `${SITE.url}/svg/stroke/${slug}.svg`,
      encodingFormat: "image/svg+xml",
      license: `${SITE.url}/license`,
      acquireLicensePage: `${SITE.url}/license`,
      creditText: SITE.name,
      creator: { "@type": "Person", name: SITE.author },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t.breadcrumb, item: `${SITE.url}/icons` },
        { "@type": "ListItem", position: 2, name: icon.category, item: `${SITE.url}${categoryHref(icon.category)}` },
        { "@type": "ListItem", position: 3, name: icon.name, item: `${SITE.url}/icons/${slug}` },
      ],
    },
  ];

  return (
    <main id="content" className="mx-auto w-full max-w-240 flex-1 px-5 pt-10 pb-20 md:px-8">
      <Breadcrumb aria-label={copy.docs.breadcrumb}>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <NextLink href="/icons">{t.breadcrumb}</NextLink>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <NextLink href={categoryHref(icon.category)}>{icon.category}</NextLink>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{icon.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <IconPageTool icon={icon} bodies={bodies} />

      <section aria-labelledby="how-to-use" className="mt-16 border-t border-line pt-10">
        <h2 id="how-to-use" className="text-h3 text-fg">
          {t.howToUse}
        </h2>
        <Tabs defaultValue="react" className="mt-5">
          <TabsList variant="pill">
            {TABS.map((tab) => (
              <TabsTrigger key={tab} value={tab}>
                {t.tabs[tab]}
              </TabsTrigger>
            ))}
          </TabsList>
          {TABS.map((tab) => (
            <TabsContent key={tab} value={tab} className="mt-4 flex flex-col gap-3">
              <Code code={snippets[tab].install} language="bash" />
              <Code code={snippets[tab].code} language={snippets[tab].language} />
            </TabsContent>
          ))}
        </Tabs>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="related" className="mt-16 border-t border-line pt-10">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="related" className="text-h3 text-fg">
              {t.moreIn(icon.category)}
            </h2>
            <NextLink href={categoryHref(icon.category)} className="inline-flex shrink-0 items-center gap-1 text-small font-medium text-link hover:underline">
              {t.seeAll(total)}
              <ArrowRightStrokeIcon aria-hidden="true" className="size-4" />
            </NextLink>
          </div>
          <ul className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(4.25rem,1fr))] gap-2">
            {related.map((r) => (
              <li key={r.slug}>
                <NextLink
                  href={`/icons/${r.slug}`}
                  className="flex aspect-[6/7] flex-col items-center justify-center gap-2.5 rounded-lg border border-line px-1 text-fg transition-colors hover:bg-muted"
                >
                  {/* Drawn from the static SVG as a mask, so it takes the text color without inlining each icon. */}
                  <span
                    aria-hidden="true"
                    className="size-5 bg-current [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain]"
                    style={{ maskImage: `url(/svg/stroke/${r.slug}.svg)` }}
                  />
                  <span className="w-full truncate text-center text-caption text-fg-muted">{r.slug}</span>
                </NextLink>
              </li>
            ))}
          </ul>
        </section>
      )}

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </main>
  );
}
