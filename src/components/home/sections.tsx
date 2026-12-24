import {
  ArrowRightStrokeIcon,
  BellStrokeIcon, BellSolidIcon, BellTwotoneIcon,
  CameraStrokeIcon, CameraSolidIcon, CameraTwotoneIcon,
  CodeStrokeIcon,
  DownloadStrokeIcon,
  GearStrokeIcon, GearSolidIcon, GearTwotoneIcon,
  GridFourStrokeIcon,
  HeartStrokeIcon, HeartSolidIcon, HeartTwotoneIcon,
  SparkleStrokeIcon,
  StarStrokeIcon,
  StarSolidIcon,
  CubeStrokeIcon,
  RocketStrokeIcon,
  TextAaStrokeIcon,
} from "@liteds/icons-react";
import { Badge } from "@liteds/react/badge";
import NextLink from "next/link";
import type { ReactNode } from "react";
import { Code } from "@/components/docs/code";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { CATEGORIES } from "@/lib/icons";
import { hrefOf } from "@/lib/nav";
import { formatReleaseDate } from "@/lib/release";
import { FIGMA_PLUGIN_HREF, SITE } from "@/lib/site";
import { ArrowLink, GUTTER, HomeSection, IconTile } from "./section";

const t = copy.home;
const CARD = "flex min-w-0 flex-col gap-3 rounded-xl border border-line bg-surface p-6";

/** Figma `Section / Styles`: one card per style with a sample row of four icons. */
export function Styles() {
  const cards = [
    { title: "Stroke", text: t.styles.stroke, badge: t.styles.default, icons: [HeartStrokeIcon, BellStrokeIcon, GearStrokeIcon, CameraStrokeIcon], tone: "text-fg" },
    { title: "Solid", text: t.styles.solid, icons: [HeartSolidIcon, BellSolidIcon, GearSolidIcon, CameraSolidIcon], tone: "text-fg" },
    { title: "Twotone", text: t.styles.twotone, icons: [HeartTwotoneIcon, BellTwotoneIcon, GearTwotoneIcon, CameraTwotoneIcon], tone: "text-link" },
  ];
  return (
    <HomeSection id="styles" eyebrow={t.styles.eyebrow} title={t.styles.title} lead={t.styles.lead}>
      <div className="grid gap-4 md:grid-cols-3">
        {cards.map((card) => (
          <div key={card.title} className={CARD}>
            <div aria-hidden="true" className={cn("mb-3 flex h-32 items-center justify-center gap-6 rounded-lg border border-line bg-bg [&_svg]:size-6", card.tone)}>
              {card.icons.map((Icon, i) => (
                <Icon key={i} />
              ))}
            </div>
            <h3 className="flex items-center gap-2 text-h5 font-semibold text-fg">
              {card.title}
              {card.badge && (
                <Badge variant="secondary" size="sm">
                  {card.badge}
                </Badge>
              )}
            </h3>
            <p className="text-small text-fg-muted">{card.text}</p>
          </div>
        ))}
      </div>
    </HomeSection>
  );
}

function UseCard({ icon, title, text, link, href, external, children }: { icon: ReactNode; title: string; text: string; link: string; href: string | null; external?: boolean; children?: ReactNode }) {
  return (
    <div className={CARD}>
      <IconTile className="size-10">{icon}</IconTile>
      <h3 className="mt-3 text-h5 font-semibold text-fg">{title}</h3>
      <p className="text-small text-fg-muted">{text}</p>
      {children}
      <ArrowLink href={href} external={external} className="mt-auto pt-4 text-small">
        {link}
      </ArrowLink>
    </div>
  );
}

/** Figma `Section / Use`: Figma plugin, React and SVG and PNG, each with a link onward. */
export function Use() {
  return (
    <HomeSection id="use" eyebrow={t.use.eyebrow} title={t.use.title} lead={t.use.lead}>
      <div className="grid gap-4 lg:grid-cols-3">
        <UseCard icon={<SparkleStrokeIcon />} title={t.use.figma.title} text={t.use.figma.text} link={t.use.figma.link} href={FIGMA_PLUGIN_HREF} external={SITE.figmaPluginLive} />
        <UseCard icon={<CodeStrokeIcon />} title={t.use.react.title} text={t.use.react.text} link={t.use.react.link} href={hrefOf("react")}>
          <Code code="npm install @liteds/icons-react" language="bash" className="mt-2" />
        </UseCard>
        <UseCard icon={<DownloadStrokeIcon />} title={t.use.svg.title} text={t.use.svg.text} link={t.use.svg.link} href={hrefOf("packages", "page")}>
          <Code code={`<img src="…/icons/stroke/heart.svg" />`} language="html" className="mt-2" />
        </UseCard>
      </div>
    </HomeSection>
  );
}

/** Figma `Section / Categories`: every category as a chip with its count, linking to the browser. */
export function Categories() {
  return (
    <HomeSection id="categories" eyebrow={t.categories.eyebrow} title={t.categories.title(CATEGORIES.length)} lead={t.categories.lead}>
      <div className="flex flex-col gap-10">
        <ul className="flex flex-wrap gap-2">
          {CATEGORIES.map((category) => (
            <li key={category.name}>
              <NextLink
                href={`/icons?category=${encodeURIComponent(category.name)}`}
                className="inline-flex h-9 items-center gap-2 rounded-full border border-line bg-bg px-3.5 text-small text-fg transition-colors hover:border-line-strong hover:bg-muted"
              >
                {category.name}
                <span className="text-caption text-fg-muted">{category.count}</span>
              </NextLink>
            </li>
          ))}
        </ul>
        <NextLink
          href="/icons"
          className="inline-flex h-9 items-center gap-1.5 self-start rounded-md border border-line bg-bg px-3.5 text-small font-medium text-fg transition-colors hover:bg-muted"
        >
          {t.categories.browse}
          <ArrowRightStrokeIcon aria-hidden="true" className="size-4" />
        </NextLink>
      </div>
    </HomeSection>
  );
}

/** Figma `Section / Lite ecosystem`: Lite, Lite Icons ("You’re here"), Lite Logos and Lite Fonts. */
export function Ecosystem() {
  const e = t.ecosystem;
  return (
    <HomeSection id="ecosystem" eyebrow={e.eyebrow} title={e.title} lead={e.lead}>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className={CARD}>
          <IconTile className="size-10 border-0 bg-primary text-primary-fg">
            <CubeStrokeIcon />
          </IconTile>
          <h3 className="mt-3 text-h5 font-semibold text-fg">{e.lite.title}</h3>
          <p className="text-small text-fg-muted">{e.lite.text}</p>
          <ArrowLink href={SITE.ecosystem.lite} external className="mt-auto pt-4 text-small">
            {e.lite.link}
          </ArrowLink>
        </div>
        <div className="flex flex-col gap-3 rounded-xl border border-link bg-primary-subtle p-6">
          <div className="flex items-start justify-between">
            <IconTile className="size-10 border-0 bg-primary text-primary-fg">
              <StarStrokeIcon />
            </IconTile>
            <Badge size="sm" className="bg-primary text-primary-fg">
              {e.here}
            </Badge>
          </div>
          <h3 className="mt-3 text-h5 font-semibold text-fg">{e.icons.title}</h3>
          <p className="text-small text-fg-muted">{e.icons.text}</p>
          <p className="mt-auto pt-4 text-small text-fg-muted">{e.icons.host}</p>
        </div>
        <div className={CARD}>
          <IconTile className="size-10 border-0 bg-primary text-primary-fg">
            <GridFourStrokeIcon />
          </IconTile>
          <h3 className="mt-3 text-h5 font-semibold text-fg">{e.logos.title}</h3>
          <p className="text-small text-fg-muted">{e.logos.text}</p>
          {SITE.ecosystem.liteLogos ? (
            <ArrowLink href={SITE.ecosystem.liteLogos} external className="mt-auto pt-4 text-small">
              {e.logos.link}
            </ArrowLink>
          ) : (
            <p className="mt-auto pt-4 text-small font-medium text-fg-muted">{e.logos.soon}</p>
          )}
        </div>
        <div className={CARD}>
          <IconTile className="size-10 border-0 bg-primary text-primary-fg">
            <TextAaStrokeIcon />
          </IconTile>
          <h3 className="mt-3 text-h5 font-semibold text-fg">{e.fonts.title}</h3>
          <p className="text-small text-fg-muted">{e.fonts.text}</p>
          <ArrowLink href={SITE.ecosystem.liteFonts} external className="mt-auto pt-4 text-small">
            {e.fonts.link}
          </ArrowLink>
        </div>
      </div>
    </HomeSection>
  );
}

/** Figma `Section / What's new`: the latest three changelog items. */
export function News() {
  const n = t.news;
  return (
    <HomeSection id="news" eyebrow={n.eyebrow} title={n.title}>
      <div className="flex flex-col gap-10">
        <ul className="grid gap-4 lg:grid-cols-3">
          {n.items.map((item) => (
            <li key={item.title} className={CARD}>
              <p className="flex items-center gap-2 text-caption text-fg-muted">
                <Badge variant="secondary" size="sm">
                  {item.tag}
                </Badge>
                <time dateTime={item.date}>{formatReleaseDate(item.date)}</time>
              </p>
              <h3 className="mt-2 text-h5 font-semibold text-fg">{item.title}</h3>
              <p className="text-small text-fg-muted">{item.text}</p>
            </li>
          ))}
        </ul>
        <ArrowLink href={hrefOf("changelog", "page")} className="text-small">
          {n.link}
        </ArrowLink>
      </div>
    </HomeSection>
  );
}

/** One floating tile around the CTA band: a `bg` card with `shadow-lg` and one icon. Decoration only. */
const TILE = "absolute flex items-center justify-center rounded-lg bg-bg text-link shadow-lg md:rounded-xl [&_svg]:size-5 md:[&_svg]:size-6";

/** Figma `Section / Call to action`: a `primary` band with floating icon tiles, Display/CTA and two actions. */
export function CallToAction() {
  const c = t.cta;
  return (
    <section aria-labelledby="cta-title" className={cn(GUTTER, "py-24 lg:py-32")}>
      <div className="relative isolate flex flex-col items-center gap-6 overflow-hidden rounded-xl bg-primary px-6 py-16 text-center text-primary-fg md:px-20 md:py-22">
        <div aria-hidden="true" inert className="pointer-events-none absolute inset-0">
          <span className={cn(TILE, "top-4 left-4 size-10 -rotate-12 md:size-14 lg:top-6 lg:left-6 lg:size-16")}>
            <HeartStrokeIcon />
          </span>
          <span className={cn(TILE, "bottom-10 left-1/5 hidden size-12 rotate-8 opacity-70 lg:flex")}>
            <StarSolidIcon />
          </span>
          <span className={cn(TILE, "bottom-4 -left-2 size-10 rotate-14 opacity-70 md:size-14 lg:bottom-14")}>
            <SparkleStrokeIcon />
          </span>
          <span className={cn(TILE, "top-4 right-4 size-10 rotate-10 md:size-14 lg:top-6 lg:right-12 lg:size-14")}>
            <BellStrokeIcon />
          </span>
          <span className={cn(TILE, "right-1/5 bottom-10 hidden size-14 -rotate-8 lg:flex")}>
            <RocketStrokeIcon />
          </span>
          <span className={cn(TILE, "-right-2 -bottom-2 size-10 -rotate-14 opacity-70 md:size-14 lg:top-1/2 lg:bottom-auto")}>
            <CameraStrokeIcon />
          </span>
        </div>
        <h2 id="cta-title" className="relative text-display-cta-mobile text-balance md:text-display-cta-tablet lg:text-display-cta-laptop xl:text-display-cta">
          {c.title}
        </h2>
        <p className="relative max-w-150 text-body-lg text-pretty">{c.text}</p>
        <div className="relative mt-4 flex flex-wrap items-center justify-center gap-x-7 gap-y-4">
          <NextLink href="/icons" className="inline-flex h-11 items-center rounded-md bg-bg px-5 text-body font-medium text-fg transition-colors hover:bg-muted">
            {c.browse}
          </NextLink>
          {hrefOf("react") && (
            <NextLink href={hrefOf("react")!} className="inline-flex items-center gap-1.5 rounded-sm text-body font-medium hover:underline">
              {c.install}
              <ArrowRightStrokeIcon aria-hidden="true" className="size-4" />
            </NextLink>
          )}
        </div>
      </div>
    </section>
  );
}
