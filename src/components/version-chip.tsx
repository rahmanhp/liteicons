"use client";

import { useEffect, useId, useRef, useState } from "react";
import { formatReleaseDate, releasedAgo } from "@/lib/release";
import { SITE } from "@/lib/site";

/** "v0.0.0 · Nov 30, 2026" with a "Released … ago" tooltip. On small screens only the version shows; tap to see the date. */
export function VersionChip() {
  const [ago, setAgo] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  const tipId = useId();
  const date = formatReleaseDate(SITE.releaseDate);

  useEffect(() => setAgo(releasedAgo(SITE.releaseDate)), []);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <span ref={ref} className="group relative inline-flex">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-describedby={tipId}
        aria-expanded={open}
        className="inline-flex h-6 items-center rounded-full border border-line px-2 text-[11px] font-medium tabular-nums text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
      >
        v{SITE.version}
        <span className="hidden md:inline">&nbsp;·&nbsp;{date}</span>
      </button>
      <span
        id={tipId}
        role="tooltip"
        className={`pointer-events-none absolute left-0 top-full z-40 mt-2 whitespace-nowrap rounded-lg bg-fg px-2.5 py-1.5 text-[12px] font-medium text-bg shadow-sm transition-opacity ${
          open ? "opacity-100" : "opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100"
        }`}
      >
        <span className="md:hidden">{date} · </span>
        {ago ?? `Released ${date}`}
      </span>
    </span>
  );
}
