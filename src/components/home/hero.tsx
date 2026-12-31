import {
  ArrowRightStrokeIcon,
  BellStrokeIcon, BellSolidIcon, BellTwotoneIcon,
  CalendarStrokeIcon, CalendarSolidIcon, CalendarTwotoneIcon,
  CameraStrokeIcon, CameraSolidIcon, CameraTwotoneIcon,
  ChatCircleStrokeIcon, ChatCircleSolidIcon, ChatCircleTwotoneIcon,
  CloudStrokeIcon, CloudSolidIcon, CloudTwotoneIcon,
  CodeStrokeIcon, CodeSolidIcon, CodeTwotoneIcon,
  CubeStrokeIcon, CubeSolidIcon, CubeTwotoneIcon,
  GearStrokeIcon, GearSolidIcon, GearTwotoneIcon,
  HeartStrokeIcon, HeartSolidIcon, HeartTwotoneIcon,
  HomeStrokeIcon, HomeSolidIcon, HomeTwotoneIcon,
  LockStrokeIcon, LockSolidIcon, LockTwotoneIcon,
  StarStrokeIcon, StarSolidIcon, StarTwotoneIcon,
} from "@liteds/icons-react";
import { Button } from "@liteds/react/button";
import NextLink from "@/components/site/link";
import type { ComponentType, SVGProps } from "react";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { CATEGORIES, ICONS, STYLES, STYLE_LABEL } from "@/lib/icons";
import { hrefOf } from "@/lib/nav";
import { SITE } from "@/lib/site";
import { GUTTER } from "./section";

const t = copy.home;

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

/** The sample row of the hero card, one component per style (Figma `Hero / Styles`). */
export const SAMPLE: Record<(typeof STYLES)[number], Icon[]> = {
  stroke: [HeartStrokeIcon, StarStrokeIcon, BellStrokeIcon, HomeStrokeIcon, GearStrokeIcon, CameraStrokeIcon, ChatCircleStrokeIcon, CalendarStrokeIcon, CloudStrokeIcon, LockStrokeIcon, CodeStrokeIcon, CubeStrokeIcon],
  solid: [HeartSolidIcon, StarSolidIcon, BellSolidIcon, HomeSolidIcon, GearSolidIcon, CameraSolidIcon, ChatCircleSolidIcon, CalendarSolidIcon, CloudSolidIcon, LockSolidIcon, CodeSolidIcon, CubeSolidIcon],
  twotone: [HeartTwotoneIcon, StarTwotoneIcon, BellTwotoneIcon, HomeTwotoneIcon, GearTwotoneIcon, CameraTwotoneIcon, ChatCircleTwotoneIcon, CalendarTwotoneIcon, CloudTwotoneIcon, LockTwotoneIcon, CodeTwotoneIcon, CubeTwotoneIcon],
};

/** Figma `Hero`: ecosystem badge, Display/Hero headline, lead and actions, four stats and the three-style card. */
export function Hero() {
  const stats = [
    { value: ICONS.length.toLocaleString("en-US"), label: t.stats.icons },
    { value: String(STYLES.length), label: t.stats.styles },
    { value: String(CATEGORIES.length), label: t.stats.categories },
    { value: "24px", label: t.stats.grid },
  ];
  return (
    <div className="border-b border-line">
      <div className="relative overflow-hidden">
        {/*
          Figma `Hero glow`: three blurred circles (layer blur 220 → CSS blur 110px). Their sizes stay fixed while their
          left edges sit at the same share of the width on every breakpoint. The glow fades out above the stats, so
          their labels sit on the page color and keep their contrast.
        */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden mask-b-from-50%">
          <div className="absolute top-[-453px] left-[48.6%] size-[1100px] rounded-full bg-primary-subtle blur-[110px]" />
          <div className="absolute top-[262px] left-[69.4%] size-[800px] rounded-full bg-primary blur-[110px]" />
          <div className="absolute top-[418px] left-[-22.2%] size-[760px] rounded-full bg-primary-subtle blur-[110px]" />
        </div>
        <div className={cn(GUTTER, "relative flex flex-col gap-10 pt-10 pb-10 md:pt-18")}>
          <a
            href={SITE.ecosystem.lite}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-2.5 self-start rounded-full border border-line bg-bg py-1 pr-3.5 pl-1 text-small text-fg transition-colors hover:border-line-strong"
          >
            <span className="rounded-full bg-primary-subtle px-2.5 py-0.5 text-caption font-medium text-link">{t.badge.label}</span>
            {t.badge.text}
            <ArrowRightStrokeIcon aria-hidden="true" className="size-4 text-fg-muted" />
            <span className="sr-only"> {copy.newTab}</span>
          </a>

          <h1 className="text-display-hero-mobile md:text-display-hero-tablet lg:text-display-hero-laptop xl:text-display-hero">
            {t.title.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h1>

          <div className="flex max-w-150 flex-col gap-8">
            <p className="text-body-lg text-pretty text-fg-muted">{t.lead}</p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <NextLink href="/icons">
                  {t.browse}
                  <ArrowRightStrokeIcon aria-hidden="true" />
                </NextLink>
              </Button>
              {hrefOf("get-started") && (
                <Button asChild size="lg" variant="secondary">
                  <NextLink href={hrefOf("get-started")!}>{t.start}</NextLink>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className={cn(GUTTER, "flex flex-col gap-10 pb-12 md:pb-20")}>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse gap-1 border-t border-line pt-4">
              <dt className="text-small text-fg-muted">{stat.label}</dt>
              <dd className="text-h1 text-fg">{stat.value}</dd>
            </div>
          ))}
        </dl>

        <div aria-hidden="true" className="flex flex-col gap-3 overflow-hidden rounded-xl border border-line bg-surface p-4 shadow-md md:p-6">
          {STYLES.map((style) => (
            <div key={style} className="flex items-center gap-4">
              <span className="w-16 shrink-0 text-small text-fg-muted md:w-24">{STYLE_LABEL[style]}</span>
              <div className="flex min-w-0 flex-1 gap-2 overflow-hidden md:justify-between">
                {SAMPLE[style].map((Icon, i) => (
                  <span
                    key={i}
                    className={cn(
                      "flex size-11 shrink-0 items-center justify-center rounded-lg border border-line bg-bg text-fg [&_svg]:size-5",
                      i === 0 && "text-link",
                    )}
                  >
                    <Icon />
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
