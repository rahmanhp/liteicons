"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SITE } from "@/lib/site";
import { Glyph } from "./glyph";

const MAIN = [
  { href: "/", label: "Icons" },
  { href: "/docs", label: "Docs" },
  { href: "/packages", label: "Packages" },
  { href: "/license", label: "License" },
];
const MORE = [
  { href: "/docs#changelog", label: "Changelog" },
  { href: "/terms", label: "Terms of use" },
  { href: "/privacy", label: "Privacy & cookies" },
];

/** Hamburger menu for small screens, so every page is reachable without scrolling to the footer. */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  // Close after navigating (adjusted during render, so the closed menu shows in the same paint).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    // The menu covers the page, so the page behind it stays put. The scrollbar's width is kept as padding so
    // nothing shifts sideways while it is hidden.
    const html = document.documentElement;
    const gap = window.innerWidth - html.clientWidth;
    const prev = { overflow: html.style.overflow, paddingRight: document.body.style.paddingRight };
    html.style.overflow = "hidden";
    if (gap > 0) document.body.style.paddingRight = `${gap}px`;
    // The menu only exists below the header breakpoint: widening the window past it closes the menu.
    const wide = window.matchMedia("(min-width: 67.5rem)");
    const onWide = () => wide.matches && setOpen(false);
    wide.addEventListener("change", onWide);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      html.style.overflow = prev.overflow;
      document.body.style.paddingRight = prev.paddingRight;
      wide.removeEventListener("change", onWide);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const item = "flex h-11 items-center rounded-lg px-3 text-[15px] font-medium transition-colors hover:bg-muted";

  return (
    <div ref={root} className="nav:hidden">
      <button
        ref={toggle}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        className="grid size-9 place-items-center rounded-lg text-fg-muted transition-colors hover:bg-muted hover:text-fg"
      >
        <Glyph name={open ? "cancel" : "menu"} size={20} />
      </button>
      {open && (
        <nav
          id="mobile-menu"
          aria-label="Menu"
          // A tap on the empty area of the overlay closes it, like a tap outside.
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
          className="fixed inset-x-0 bottom-0 top-[57px] z-40 overflow-y-auto overscroll-contain bg-bg/90 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur supports-[backdrop-filter]:bg-bg/75 motion-safe:animate-[menu-in_160ms_var(--ease-out-soft)]"
        >
          <ul>
            {MAIN.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={pathname === l.href ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={`${item} aria-[current=page]:bg-muted`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <a href={SITE.supportUrl} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)} className={`${item} gap-2`}>
                <Glyph name="heart" size={18} />
                Support
                <Glyph name="arrow-line-up-right" size={14} className="text-fg-subtle" />
                <span className="sr-only">(opens PayPal in a new tab)</span>
              </a>
            </li>
          </ul>
          <ul className="mt-2 border-t border-line pt-2">
            {MORE.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={() => setOpen(false)} className={`${item} h-10 text-[14px] text-fg-muted hover:text-fg`}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
