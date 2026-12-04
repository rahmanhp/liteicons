import Link from "next/link";
import { ICONS } from "@/lib/icons";
import { SITE } from "@/lib/site";
import { BundleButton } from "./bundle-dialog";
import { DownloadAll } from "./download-all";
import { Glyph, Logo } from "./glyph";
import { MobileMenu } from "./mobile-menu";
import { ThemeToggle } from "./theme-toggle";
import { VersionChip } from "./version-chip";

const NAV = [
  { href: "/", label: "Icons" },
  { href: "/docs", label: "Docs" },
  { href: "/packages", label: "Packages" },
  { href: "/license", label: "License" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line">
      {/* The blur sits on its own layer: backdrop-filter on the header itself would make it the containing block of
          the fixed mobile menu, which iOS Safari then can't scroll by touch. */}
      <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-bg/90 backdrop-blur supports-[backdrop-filter]:bg-bg/75" />
      <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-4 px-4 sm:px-6">
        <Link href="/" aria-label="Lite Icons home" className="rounded-md">
          <Logo />
        </Link>
        <VersionChip />
        <nav aria-label="Main" className="ml-auto flex items-center gap-1">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hidden h-9 items-center rounded-lg px-3 text-[13px] font-medium text-fg-muted transition-colors hover:bg-muted hover:text-fg nav:inline-flex"
            >
              {item.label}
            </Link>
          ))}
          <a
            href={SITE.supportUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] font-medium text-fg-muted transition-colors hover:bg-muted hover:text-fg nav:inline-flex"
          >
            <Glyph name="heart" size={16} />
            Support
            <span className="sr-only">(opens PayPal in a new tab)</span>
          </a>
          <BundleButton />
          <DownloadAll />
          <ThemeToggle />
          <MobileMenu />
        </nav>
      </div>
    </header>
  );
}

const FOOTER: { title: string; links: { href: string; label: string; external?: boolean }[] }[] = [
  {
    title: "Product",
    links: [
      { href: "/", label: "Browse icons" },
      { href: "/docs", label: "Documentation" },
      { href: "/packages", label: "Packages & tools" },
      { href: "/docs#changelog", label: "Changelog" },
      { href: SITE.supportUrl, label: "Support", external: true },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/license", label: "License" },
      { href: "/terms", label: "Terms of use" },
      { href: "/privacy", label: "Privacy & cookies" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-10 sm:px-6 md:grid-cols-[1fr_auto_auto] md:gap-16">
        <div>
          <Logo className="text-fg" />
          <p className="mt-3 max-w-[40ch] text-[13px] leading-relaxed text-fg-muted">
            {ICONS.length.toLocaleString("en-US")} icons in Solid, Stroke and Twotone. Free for personal and
            commercial use, with credit.
          </p>
        </div>
        {FOOTER.map((group) => (
          <div key={group.title}>
            <h2 className="text-[13px] font-semibold">{group.title}</h2>
            <ul className="mt-3 space-y-2">
              {group.links.map((link) => (
                <li key={link.href}>
                  {link.external ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[13px] text-fg-muted transition-colors hover:text-fg"
                    >
                      {link.label}
                      <Glyph name="arrow-line-up-right" size={12} />
                      <span className="sr-only">(opens PayPal in a new tab)</span>
                    </a>
                  ) : (
                    <Link href={link.href} className="text-[13px] text-fg-muted transition-colors hover:text-fg">
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mx-auto max-w-[1440px] border-t border-line px-4 py-4 text-[12px] text-fg-subtle sm:px-6">
        © {new Date().getFullYear()} {SITE.name} · Created by Rahman Haryanto
      </div>
    </footer>
  );
}
