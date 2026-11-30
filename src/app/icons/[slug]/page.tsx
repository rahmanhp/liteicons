import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { IconActions } from "@/components/icon-actions";
import { IconSvg } from "@/components/icon-svg";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { ICONS, ICON_BY_SLUG, STYLES, STYLE_LABEL, componentName } from "@/lib/icons";
import { readIconBodies } from "@/lib/icons-server";
import { SITE } from "@/lib/site";

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return ICONS.map((icon) => ({ slug: icon.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const icon = ICON_BY_SLUG.get(slug);
  if (!icon) return {};
  const title = `${icon.name} icon — free SVG & React`;
  const description = `${icon.name} icon from the ${icon.category} category, in Solid, Stroke and Twotone. Free SVG on a 24px grid: copy as SVG or React, or download SVG and PNG.`;
  return {
    title,
    description,
    keywords: [icon.name.toLowerCase(), ...(icon.tags ?? [])],
    alternates: { canonical: `/icons/${slug}` },
    openGraph: { title: `${icon.name} icon · ${SITE.name}`, description, url: `/icons/${slug}`, type: "article" },
    twitter: { card: "summary_large_image", title: `${icon.name} icon · ${SITE.name}`, description },
  };
}

export default async function IconPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const icon = ICON_BY_SLUG.get(slug);
  if (!icon) notFound();

  const bodies = readIconBodies(slug);
  const related = ICONS.filter((i) => i.category === icon.category && i.slug !== slug).slice(0, 24);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "ImageObject",
      name: `${icon.name} icon`,
      keywords: (icon.tags ?? []).join(", "),
      description: `${icon.name} icon in Solid, Stroke and Twotone styles.`,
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
        { "@type": "ListItem", position: 1, name: "Icons", item: SITE.url },
        { "@type": "ListItem", position: 2, name: icon.category, item: `${SITE.url}/?category=${encodeURIComponent(icon.category)}` },
        { "@type": "ListItem", position: 3, name: icon.name, item: `${SITE.url}/icons/${slug}` },
      ],
    },
  ];

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <nav aria-label="Breadcrumb" className="text-[13px] text-fg-muted">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-fg">Icons</Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link href={`/?category=${encodeURIComponent(icon.category)}`} className="hover:text-fg">
                {icon.category}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li className="text-fg" aria-current="page">{icon.name}</li>
          </ol>
        </nav>

        <h1 className="mt-4 text-[32px] font-semibold leading-tight tracking-[-0.03em] sm:text-[44px]">{icon.name} icon</h1>
        <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-fg-muted">
          A free {icon.name.toLowerCase()} icon from the {icon.category} set, available in Solid, Stroke and Twotone.
          Drawn on a 24px grid and exported as clean SVG that inherits <code className="font-mono text-[13px]">currentColor</code>.
        </p>

        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          {STYLES.map((style) => (
            <figure key={style} className="flex flex-col items-center gap-4 rounded-2xl border border-line bg-surface px-6 py-10">
              <IconSvg body={bodies[style]} size={96} />
              <figcaption className="text-[13px] text-fg-muted">{icon.name} · {STYLE_LABEL[style]}</figcaption>
            </figure>
          ))}
        </div>

        <IconActions icon={icon} bodies={bodies} />

        {icon.tags && icon.tags.length > 0 && (
          <section className="mt-10" aria-labelledby="tags">
            <h2 id="tags" className="text-[13px] font-medium text-fg-muted">Tags</h2>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {icon.tags.map((tag) => (
                <li key={tag}>
                  <Link
                    href={`/?q=${encodeURIComponent(tag)}`}
                    className="inline-flex h-7 items-center rounded-full border border-line px-2.5 text-[12px] text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
                  >
                    {tag}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-12" aria-labelledby="usage">
          <h2 id="usage" className="text-[20px] font-semibold tracking-[-0.02em]">How to use</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-[14px] leading-relaxed text-fg-muted">
            <li>Pick a style above and copy the SVG, or the React component <code className="font-mono text-[13px]">{componentName(icon)}</code>.</li>
            <li>Paste it into your markup. The icon uses <code className="font-mono text-[13px]">fill=&quot;currentColor&quot;</code>, so it takes the surrounding text color.</li>
            <li>Set <code className="font-mono text-[13px]">width</code> and <code className="font-mono text-[13px]">height</code> to resize. Read the <Link href="/docs" className="text-fg underline underline-offset-4">documentation</Link> for accessibility tips.</li>
          </ol>
        </section>

        {related.length > 0 && (
          <section className="mt-12" aria-labelledby="related">
            <h2 id="related" className="text-[20px] font-semibold tracking-[-0.02em]">More {icon.category} icons</h2>
            <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(104px,1fr))] gap-1">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link
                    href={`/icons/${r.slug}`}
                    className="flex aspect-square flex-col items-center justify-center gap-3 rounded-xl border border-transparent px-2 text-center transition-colors hover:border-line hover:bg-surface"
                  >
                    {/* Drawn from the static SVG file as a mask, so it follows the text color without inlining
                        24 icons into every page's HTML. */}
                    <span
                      aria-hidden
                      className="size-6 bg-current [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain]"
                      style={{ maskImage: `url(/svg/stroke/${r.slug}.svg)` }}
                    />
                    <span className="w-full truncate text-[11px] text-fg-muted">{r.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
      <SiteFooter />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
