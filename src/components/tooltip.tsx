"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, type ReactNode } from "react";

/** Space kept between a tooltip and the edge of the screen. */
export const EDGE = 8;
const GAP = 8;

/**
 * Where a tooltip goes: centered on its anchor, below it. Near an edge it slides just far enough to keep
 * EDGE px from the screen's edge, and it moves above the anchor when there's no room below.
 * Returns the left offset (relative to the anchor's left edge) and whether to place it above.
 */
export function placeTip(anchor: { left: number; width: number; top: number; bottom: number }, tip: { width: number; height: number }, viewport: { width: number; height: number }) {
  const centered = anchor.left + anchor.width / 2 - tip.width / 2;
  const max = viewport.width - EDGE - tip.width;
  const left = Math.max(EDGE, Math.min(centered, max));
  const roomBelow = viewport.height - anchor.bottom - GAP - EDGE;
  const roomAbove = anchor.top - GAP - EDGE;
  const above = tip.height > roomBelow && roomAbove >= tip.height;
  return { left: left - anchor.left, above };
}

/** Positions `tip` against its parent element (the anchor) so it stays on screen. */
export function fitTip(tip: HTMLElement | null) {
  const anchor = tip?.parentElement;
  if (!tip || !anchor) return;
  const a = anchor.getBoundingClientRect();
  const { left, above } = placeTip(a, { width: tip.offsetWidth, height: tip.offsetHeight }, { width: document.documentElement.clientWidth, height: window.innerHeight });
  tip.style.left = `${left}px`;
  tip.style.right = "auto";
  tip.style.top = above ? "auto" : `calc(100% + ${GAP}px)`;
  tip.style.bottom = above ? `calc(100% + ${GAP}px)` : "auto";
}

/**
 * A small dark tooltip shown on hover and keyboard focus of its parent (which needs `group relative`).
 * Pass `open` to show it on demand (e.g. after a tap). Its position is worked out when it shows, so it
 * never runs past the edge of the screen. Until then (server render) it hangs from the anchor's right edge,
 * which is safe for the header buttons it's used on.
 */
export function Tooltip({ children, id, open, className = "" }: { children: ReactNode; id?: string; open?: boolean; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const fit = useCallback(() => fitTip(ref.current), []);

  useEffect(() => {
    const anchor = ref.current?.parentElement;
    if (!anchor) return;
    anchor.addEventListener("pointerenter", fit);
    anchor.addEventListener("focusin", fit);
    window.addEventListener("resize", fit);
    return () => {
      anchor.removeEventListener("pointerenter", fit);
      anchor.removeEventListener("focusin", fit);
      window.removeEventListener("resize", fit);
    };
  }, [fit]);

  // Re-measure when shown on demand or when the text changes (e.g. "Dark mode" ↔ "Light mode").
  useLayoutEffect(fit, [fit, open, children]);

  return (
    <span
      ref={ref}
      id={id}
      role={id ? "tooltip" : undefined}
      aria-hidden={id ? undefined : true}
      className={`pointer-events-none absolute right-0 top-[calc(100%+8px)] z-40 whitespace-nowrap rounded-lg bg-fg px-2.5 py-1.5 text-[12px] font-medium text-bg shadow-sm transition-opacity ${
        open ? "opacity-100" : "opacity-0 md:group-hover:opacity-100 md:group-has-[:focus-visible]:opacity-100"
      } ${className}`}
    >
      {children}
    </span>
  );
}
