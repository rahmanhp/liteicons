import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { PlatformTabs } from "@/components/docs/platform-tabs";
import { PreviewFrame } from "@/components/docs/preview-frame";
import { ArrowLink } from "@/components/home/section";
import { IconActions, IconInstall, IconPreviewCode, IconPrompt } from "@/components/icons/icon-code";
import { IconInUse } from "@/components/icons/icon-in-use";
import { IconPageTool } from "@/components/icons/icon-page-tool";
import { RelatedIcons } from "@/components/icons/related-icons";
import { PageShell } from "@/components/site/page-shell";
import { en as copy } from "@/content/en";
import { PARTS } from "@/content/icon-page";
import { CATEGORIES, ICONS, ICON_BY_SLUG, type IconMeta } from "@/lib/icons";
import { readIconBodies } from "@/lib/icons-server";
import { DOC_ENTRIES } from "@/lib/nav";
import { pageSocial } from "@/lib/seo";
import { SITE, absoluteUrl } from "@/lib/site";

const t = copy.detail;
const ICONS_ENTRY = DOC_ENTRIES.find((entry) => entry.page.slug === "icons")!.page;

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

function Section({ id, title, lead, action, children }: { id: string; title: string; lead?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-12 border-t border-line pt-8">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id={id} className="scroll-mt-24 text-h2 text-fg">
          {title}
        </h2>
        {action}
      </div>
      {lead && <p className="mt-2 text-body text-pretty text-fg-muted">{lead}</p>}
      {children}
    </section>
  );
}

/** The page of an icon: the tool to style, copy and download it, then the icon in use, its code per platform and a prompt. */
export default async function IconPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const icon = ICON_BY_SLUG.get(slug);
  if (!icon) notFound();

  const bodies = readIconBodies(slug);
  const siblings = ICONS.filter((i) => i.category === icon.category);
  const at = siblings.indexOf(icon);
  const neighbour = (other: IconMeta | undefined) => (other ? { label: other.name, href: `/icons/${other.slug}` } : null);
  const related = siblings.filter((i) => i !== icon).slice(0, 14);
  const total = CATEGORIES.find((c) => c.name === icon.category)?.count ?? 0;
  const crumbs = [
    { label: ICONS_ENTRY.label, href: "/icons" },
    { label: icon.category, href: categoryHref(icon.category) },
  ];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "ImageObject",
      name: `${icon.name} icon`,
      description: t.description(icon.name, icon.category),
      keywords: (icon.tags ?? []).join(", "),
      contentUrl: absoluteUrl(`/svg/stroke/${slug}.svg`),
      encodingFormat: "image/svg+xml",
      license: absoluteUrl("/legal/license"),
      acquireLicensePage: absoluteUrl("/legal/license"),
      creditText: SITE.name,
      creator: { "@type": "Person", name: SITE.author },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [...crumbs, { label: icon.name, href: `/icons/${slug}` }].map(({ label, href }, index) => ({ "@type": "ListItem", position: index + 1, name: label, item: absoluteUrl(href) })),
    },
  ];

  return (
    <PageShell
      href={`/icons/${slug}`}
      title={icon.name}
      description={t.description(icon.name, icon.category)}
      crumbs={crumbs}
      pager={{ prev: neighbour(siblings[at - 1]), next: neighbour(siblings[at + 1]) }}
    >
      <div data-md="skip">
        <IconPageTool icon={icon} bodies={bodies} />
      </div>

      <Section id="in-use" title={t.inUse.title} lead={t.inUse.text}>
        <div className="mt-5 flex flex-col gap-4">
          <PlatformTabs />
          <IconActions icon={icon} />
        </div>
        <div data-md="preview" className="mt-6">
          <PreviewFrame
            label={t.inUse.preview(icon.name)}
            parts={PARTS}
            hint={t.inUse.hint}
            note={t.inUse.note}
            code={<IconPreviewCode icon={icon} />}
          >
            <IconInUse name={icon.name} bodies={bodies} />
          </PreviewFrame>
        </div>
      </Section>

      <Section id="install" title={t.install.title}>
        <IconInstall icon={icon} />
      </Section>

      <Section id="prompt" title={t.prompt.title} lead={t.prompt.text(icon.name)}>
        <IconPrompt icon={icon} />
      </Section>

      {related.length > 0 && (
        <Section
          id="related"
          title={t.moreIn(icon.category)}
          action={
            <ArrowLink href={categoryHref(icon.category)} className="text-small">
              {t.seeAll(total)}
            </ArrowLink>
          }
        >
          <RelatedIcons slugs={related.map((one) => one.slug)} />
        </Section>
      )}

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </PageShell>
  );
}
