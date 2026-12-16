import type { Metadata } from "next";
import Link from "next/link";
import { InstallCommand } from "@/components/install-command";
import { DownloadAllLinks } from "@/components/packages-actions";
import { isFigmaPluginLive, npmVersion } from "@/lib/availability";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { ICONS } from "@/lib/icons";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Packages & tools",
  description: `Use Lite Icons from npm in JavaScript, React, Vue, Svelte, Astro, React Native or Angular, download all ${ICONS.length.toLocaleString("en-US")} icons as SVG and PNG, or build your own bundle.`,
  alternates: { canonical: "/packages" },
};

// Checked hourly: npm versions, and whether the Figma plugin has passed Figma's review.
export const revalidate = 3600; // same as REVALIDATE_SECONDS (Next.js needs a literal here)

const count = ICONS.length.toLocaleString("en-US");

type Card = {
  icon: string;
  name: string;
  badge: string;
  description: string;
  /** Packages to install, peer dependencies included. */
  install?: string[];
  links?: { label: string; href: string; primary?: boolean; external?: boolean }[];
  extra?: React.ReactNode;
};

const PACKAGES: Card[] = [
  {
    icon: "brackets-curly",
    name: "@liteds/icons",
    badge: `v${SITE.version}`,
    description: `SVG data for all ${count} icons in three styles, with toSvg and createSvgElement. For plain JavaScript and any framework. Tree-shakable, TypeScript-ready.`,
    install: ["@liteds/icons"],
    links: [
      { label: "Guide", href: "/docs#javascript", primary: true },
      { label: "npm", href: "https://www.npmjs.com/package/@liteds/icons", external: true },
    ],
  },
  {
    icon: "atom",
    name: "@liteds/icons-react",
    badge: `v${SITE.version}`,
    description: "React components for every icon: HeartIcon, HeartSolidIcon, HeartTwotoneIcon. Size, color and title props. Tree-shakable, TypeScript-ready.",
    install: ["@liteds/icons-react"],
    links: [
      { label: "Guide", href: "/docs#react", primary: true },
      { label: "npm", href: "https://www.npmjs.com/package/@liteds/icons-react", external: true },
    ],
  },  {
    icon: "hexagon",
    name: "@liteds/icons-vue",
    badge: `v${SITE.version}`,
    description: "Vue 3 components with the same names and props: HeartIcon, HeartSolidIcon, HeartTwotoneIcon. Server rendering (Nuxt) ready.",
    install: ["@liteds/icons-vue"],
    links: [
      { label: "Guide", href: "/docs#frameworks", primary: true },
      { label: "npm", href: "https://www.npmjs.com/package/@liteds/icons-vue", external: true },
    ],
  },
  {
    icon: "flame",
    name: "@liteds/icons-svelte",
    badge: `v${SITE.version}`,
    description: "Svelte components for Svelte 4 and 5 and SvelteKit. Same names and props; only the icons you import are bundled.",
    install: ["@liteds/icons-svelte"],
    links: [
      { label: "Guide", href: "/docs#frameworks", primary: true },
      { label: "npm", href: "https://www.npmjs.com/package/@liteds/icons-svelte", external: true },
    ],
  },
  {
    icon: "lightning",
    name: "@liteds/icons-astro",
    badge: `v${SITE.version}`,
    description: "Astro components that render plain SVG on the server, with no client JavaScript.",
    install: ["@liteds/icons-astro"],
    links: [
      { label: "Guide", href: "/docs#frameworks", primary: true },
      { label: "npm", href: "https://www.npmjs.com/package/@liteds/icons-astro", external: true },
    ],
  },
  {
    icon: "device-mobile",
    name: "@liteds/icons-react-native",
    badge: `v${SITE.version}`,
    description: "React Native components built on react-native-svg, for Expo and bare apps.",
    install: ["@liteds/icons-react-native", "react-native-svg"],
    links: [
      { label: "Guide", href: "/docs#frameworks", primary: true },
      { label: "npm", href: "https://www.npmjs.com/package/@liteds/icons-react-native", external: true },
    ],
  },
  {
    icon: "brackets-angle",
    name: "@liteds/icons-angular",
    badge: `v${SITE.version}`,
    description: "A standalone <lite-icon> component plus icon data for Angular 16 and later, with SSR support.",
    install: ["@liteds/icons-angular"],
    links: [
      { label: "Guide", href: "/docs#frameworks", primary: true },
      { label: "npm", href: "https://www.npmjs.com/package/@liteds/icons-angular", external: true },
    ],
  },
];

const TOOLS: Card[] = [
  {
    icon: "file-zip",
    name: "Download all",
    badge: "SVG + PNG",
    description: `Every icon in Stroke, Solid and Twotone as SVG and 512px PNG in one ZIP. Black for light backgrounds, white for dark.`,
    extra: <DownloadAllLinks />,
  },
  {
    icon: "shopping-bag",
    name: "Bundle",
    badge: "ZIP",
    description: "Pick icons one by one, each in its own style and color, and download them together as one ZIP.",
    links: [
      { label: "Guide", href: "/docs#bundle", primary: true },
      { label: "Browse icons", href: "/" },
    ],
  },
  {
    icon: "bezier-curve",
    name: "Figma plugin",
    badge: "Figma · FigJam",
    description: "Search Lite Icons inside Figma and FigJam, pick a style, size and color, and click or drag to insert editable vectors.",
    links: [{ label: "Open in Figma Community", href: SITE.figmaPluginUrl, primary: true, external: true }],
  },
  {
    icon: "grid-four",
    name: "Figma file",
    badge: "Components",
    description: `All ${count} icons as Figma components with a Style variant (Stroke, Solid, Twotone), grouped by category. Duplicate it and use the icons from the Assets panel.`,
    links: [{ label: "Duplicate from Figma Community", href: SITE.figmaFileUrl, primary: true, external: true }],
  },
];

/** Shows the live npm version; a package that isn't on npm yet is marked "Coming soon" without install links. */
async function withNpm(cards: Card[]): Promise<Card[]> {
  const versions = await Promise.all(cards.map((c) => npmVersion(c.name)));
  return cards.map((c, i) =>
    versions[i]
      ? { ...c, badge: `v${versions[i]}` }
      : { ...c, badge: "Coming soon", install: undefined, links: c.links?.filter((l) => !l.href.includes("npmjs.com")) },
  );
}

/** The plugin card links to Figma Community only once the plugin is public. */
async function withPlugin(cards: Card[]): Promise<Card[]> {
  if (await isFigmaPluginLive()) return cards;
  return cards.map((c) =>
    c.name === "Figma plugin" ? { ...c, badge: "In review", description: `${c.description} Coming soon: it’s in review at Figma.`, links: [] } : c,
  );
}

export default async function PackagesPage() {
  const [packages, tools] = await Promise.all([withNpm(PACKAGES), withPlugin(TOOLS)]);
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <p className="text-[13px] font-medium text-fg-muted">Packages</p>
        <h1 className="mt-2 text-[32px] font-semibold leading-tight tracking-[-0.03em] sm:text-[44px]">Packages & tools</h1>
        <p className="mt-4 max-w-[60ch] text-[16px] leading-relaxed text-fg-muted">
          Use Lite Icons in code from npm, or take the files with you. Everything is free for personal and commercial use,
          with credit, under the <Link href="/license" className="text-fg underline underline-offset-4">Lite Icons License</Link>.
        </p>

        <Section title="npm packages" cards={packages} />
        <Section title="Tools & downloads" cards={tools} />
      </main>
      <SiteFooter />
    </div>
  );
}

function Section({ title, cards }: { title: string; cards: Card[] }) {
  return (
    <section className="mt-12" aria-labelledby={`h-${title}`}>
      <h2 id={`h-${title}`} className="text-[18px] font-semibold tracking-[-0.01em]">
        {title}
      </h2>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <li key={c.name} className="flex flex-col rounded-2xl border border-line p-5">
            <div className="flex items-start justify-between gap-3">
              <span className="grid size-11 place-items-center rounded-xl border border-line bg-bg">
                <span
                  aria-hidden
                  className="size-6 bg-current [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain]"
                  style={{ maskImage: `url(/svg/stroke/${c.icon}.svg)` }}
                />
              </span>
              <span className="rounded-full border border-line px-2 py-0.5 text-[11px] font-medium tabular-nums text-fg-muted">
                {c.badge}
              </span>
            </div>
            <h3 className={`mt-4 text-[16px] font-semibold ${c.name.startsWith("@liteds/icons") ? "font-mono text-[15px]" : ""}`}>{c.name}</h3>
            <p className="mt-2 flex-1 text-[14px] leading-relaxed text-fg-muted">{c.description}</p>
            {c.install && (
              <div className="mt-4">
                <InstallCommand packages={c.install} />
              </div>
            )}
            {c.extra && <div className="mt-4">{c.extra}</div>}
            {c.links && c.links.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {c.links.map((l) =>
                  l.external ? (
                    <a
                      key={l.label}
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex h-9 items-center rounded-lg px-3 text-[13px] font-medium transition-colors ${
                        l.primary ? "bg-fg text-inverse hover:opacity-90" : "border border-line hover:border-line-strong hover:bg-surface"
                      }`}
                    >
                      {l.label}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : (
                    <Link
                      key={l.label}
                      href={l.href}
                      className={`inline-flex h-9 items-center rounded-lg px-3 text-[13px] font-medium transition-colors ${
                        l.primary ? "bg-fg text-inverse hover:opacity-90" : "border border-line hover:border-line-strong hover:bg-surface"
                      }`}
                    >
                      {l.label}
                    </Link>
                  ),
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
