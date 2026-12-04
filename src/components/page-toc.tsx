"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { Glyph } from "./glyph";

export type TocItem = { id: string; label: string };

/** A heading counts as current once its top passes this line (sticky header + a little room, like scroll-margin). */
const ACTIVE_LINE = 120;

function subscribeScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", onChange);
  window.addEventListener("hashchange", onChange);
  return () => {
    window.removeEventListener("scroll", onChange);
    window.removeEventListener("resize", onChange);
    window.removeEventListener("hashchange", onChange);
  };
}

function currentId(toc: TocItem[]) {
  const root = document.documentElement;
  // At the very bottom the last sections may never reach the line, so the last one is current.
  if (window.scrollY > 0 && window.scrollY + window.innerHeight >= root.scrollHeight - 2) return toc[toc.length - 1].id;
  let id = toc[0].id;
  for (const t of toc) {
    const el = document.getElementById(t.id);
    if (el && el.getBoundingClientRect().top <= ACTIVE_LINE) id = t.id;
  }
  return id;
}

/**
 * "On this page" navigation with the current section marked. Wide screens: a sticky sidebar. Small screens: a bar at
 * the bottom showing the current section, which opens the list and closes again on scroll, Escape or a pick.
 */
export function PageToc({ toc }: { toc: TocItem[] }) {
  const active = useSyncExternalStore(
    subscribeScroll,
    () => currentId(toc),
    () => toc[0].id,
  );
  const activeLabel = toc.find((t) => t.id === active)?.label ?? toc[0].label;

  return (
    <>
      <aside className="sticky top-24 hidden max-h-[calc(100dvh-8rem)] w-48 shrink-0 self-start overflow-y-auto scrollbar-thin lg:block">
        <nav aria-label="On this page">
          <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">On this page</p>
          <ul className="mt-3 border-l border-line">
            {toc.map((t) => (
              <li key={t.id}>
                <a
                  href={`#${t.id}`}
                  aria-current={t.id === active ? "location" : undefined}
                  className="-ml-px block border-l border-transparent py-1 pl-3 text-[13px] text-fg-muted transition-colors hover:text-fg aria-[current=location]:border-fg aria-[current=location]:font-medium aria-[current=location]:text-fg"
                >
                  {t.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <MobileToc toc={toc} active={active} activeLabel={activeLabel} />
    </>
  );
}

// Open: grow with a slight overshoot; close: shrink back with an ease-in. Opacity fades only in the first 50ms of
// opening and the last 50ms of closing.
const GROW = "cubic-bezier(0.34, 1.3, 0.64, 1)";
const SHRINK = "cubic-bezier(0.4, 0, 1, 1)";
const PANEL_OPEN = `scale 300ms ${GROW}, translate 300ms ${GROW}, opacity 50ms linear, visibility 0s`;
const PANEL_CLOSE = `scale 220ms ${SHRINK}, translate 220ms ${SHRINK}, opacity 50ms linear 170ms, visibility 0s linear 220ms`;

function MobileToc({ toc, active, activeLabel }: { toc: TocItem[]; active: string; activeLabel: string }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    // Opening never scrolls the page, so any page scroll means the reader moved on: collapse.
    const close = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("scroll", close, { passive: true });
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("scroll", close);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <div
      ref={root}
      className="fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 mx-auto max-w-[480px] lg:hidden"
    >
      {/* A panel floating above the bar that grows out of it and shrinks back into it (scale from the bottom
          center). Always mounted so it animates both ways, with translate, scale and opacity only: the compositor
          runs those, so they stay smooth while the page scrolls. Opacity only softens the first and last moments.
          Closed, it is inert and invisible; visibility flips at the end of the closing transition. */}
      <div
        inert={!open}
        style={{ transition: open ? PANEL_OPEN : PANEL_CLOSE }}
        className={`absolute inset-x-0 bottom-full mb-2 origin-bottom rounded-2xl border border-line bg-surface shadow-pop will-change-[translate,scale] ${
          open ? "visible translate-y-0 scale-100 opacity-100" : "invisible translate-y-2 scale-50 opacity-0"
        }`}
      >
        <nav
          id={listId}
          aria-label="On this page"
          className="max-h-[min(60dvh,440px)] overflow-y-auto overscroll-contain p-2"
        >
          <p className="px-3 pb-1 pt-2 text-[12px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">On this page</p>
          <ul>
            {toc.map((t) => (
              <li key={t.id}>
                <a
                  href={`#${t.id}`}
                  aria-current={t.id === active ? "location" : undefined}
                  onClick={() => setOpen(false)}
                  className="flex h-10 items-center gap-2.5 rounded-lg px-3 text-[14px] text-fg-muted transition-colors hover:bg-muted hover:text-fg aria-[current=location]:bg-muted aria-[current=location]:font-medium aria-[current=location]:text-fg"
                >
                  <span
                    aria-hidden
                    className={`size-1.5 shrink-0 rounded-full ${t.id === active ? "bg-fg" : "bg-transparent"}`}
                  />
                  {t.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <button
        ref={button}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={listId}
        className="flex h-12 w-full items-center gap-3 rounded-2xl border border-line bg-surface px-4 text-left shadow-pop"
      >
        <span className="text-[12px] font-medium text-fg-subtle">On this page</span>
        <span className="min-w-0 flex-1 truncate text-[14px] font-medium">{activeLabel}</span>
        <Glyph name="chevron-down" size={16} className={`shrink-0 text-fg-muted transition-transform duration-300 ease-[cubic-bezier(0.34,1.3,0.64,1)] ${open ? "" : "rotate-180"}`} />
      </button>
    </div>
  );
}
