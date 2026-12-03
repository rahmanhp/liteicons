"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { formatReleaseDate, releasedAgo } from "@/lib/release";
import { SITE } from "@/lib/site";
import { Tooltip } from "./tooltip";

const noopSubscribe = () => () => {};

/** "v0.0.1 · Dec 2, 2026" with a "Released … ago" tooltip. On small screens only the version shows; tap to see the date. */
export function VersionChip() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  const tipId = useId();
  const date = formatReleaseDate(SITE.releaseDate);

  // Relative time depends on the visitor's clock: computed on the client only, so hydration matches the static HTML.
  const ago = useSyncExternalStore(
    noopSubscribe,
    () => releasedAgo(SITE.releaseDate),
    () => null,
  );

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
      <Tooltip id={tipId} open={open}>
        <span className="md:hidden">{date} · </span>
        {ago ?? `Released ${date}`}
      </Tooltip>
    </span>
  );
}
