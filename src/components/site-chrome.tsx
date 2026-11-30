import Link from "next/link";
import { ICONS } from "@/lib/icons";
import { SITE } from "@/lib/site";
import { Logo } from "./glyph";
import { ThemeToggle } from "./theme-toggle";

const NAV = [
  { href: "/", label: "Icons" },
  { href: "/docs", label: "Docs" },
  { href: "/license", label: "License" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur supports-[backdrop-filter]:bg-bg/75">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-4 px-4 sm:px-6">
        <Link href="/" aria-label="Lite Icons home" className="rounded-md">
          <Logo />
        </Link>
        <span className="hidden rounded-full border border-line px-2 py-0.5 text-[11px] font-medium text-fg-muted md:inline">
          v{SITE.version} · {ICONS.length.toLocaleString("en-US")} icons
        </span>
        <nav aria-label="Main" className="ml-auto flex items-center gap-1">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hidden h-9 items-center rounded-lg px-3 text-[13px] font-medium text-fg-muted transition-colors hover:bg-muted hover:text-fg sm:inline-flex"
            >
              {item.label}
            </Link>
          ))}
          <a
            href={SITE.repo}
            className="hidden h-9 items-center rounded-lg px-3 text-[13px] font-medium text-fg-muted transition-colors hover:bg-muted hover:text-fg sm:inline-flex"
          >
            GitHub
          </a>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}

const FOOTER = [
  {
    title: "Product",
    links: [
      { href: "/", label: "Browse icons" },
      { href: "/docs", label: "Documentation" },
      { href: "/docs#changelog", label: "Changelog" },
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
            commercial use under the MIT License.
          </p>
        </div>
        {FOOTER.map((group) => (
          <div key={group.title}>
            <h2 className="text-[13px] font-semibold">{group.title}</h2>
            <ul className="mt-3 space-y-2">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-[13px] text-fg-muted transition-colors hover:text-fg">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mx-auto max-w-[1440px] border-t border-line px-4 py-4 text-[12px] text-fg-subtle sm:px-6">
        © {new Date().getFullYear()} {SITE.author}. Lite Icons is open source.
      </div>
    </footer>
  );
}
