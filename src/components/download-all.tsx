"use client";

import { useEffect, useRef, useState } from "react";
import { ICONS } from "@/lib/icons";
import { SITE } from "@/lib/site";
import { track } from "@/lib/track";
import { Glyph } from "./glyph";

type Variant = "white" | "black";
type Info = Record<Variant, { file: string; bytes: number }>;

const FILE_NAME = `lite-icons-v${SITE.version}.zip`;
const VARIANTS: { id: Variant; label: string; note: string }[] = [
  { id: "white", label: "White Version", note: "For dark backgrounds" },
  { id: "black", label: "Black Version", note: "For light backgrounds" },
];

const mb = (bytes: number) => `${(bytes / 1e6).toFixed(1)} MB`;

/** Header button that opens the "Download all" dialog (every icon as SVG + 512px PNG in one ZIP). */
export function DownloadAll() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [info, setInfo] = useState<Info | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  const open = () => {
    const current = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    setTheme(current);
    dialog.current?.showModal();
    // Focus the theme-matching version (white for dark, black for light).
    requestAnimationFrame(() =>
      dialog.current?.querySelector<HTMLElement>(`[data-variant="${current === "dark" ? "white" : "black"}"]`)?.focus(),
    );
    if (!info)
      fetch("/downloads/manifest.json")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => d && setInfo(d))
        .catch(() => {});
  };

  // The theme-matching version is the default: white icons for the dark theme, black for light.
  const preferred: Variant = theme === "dark" ? "white" : "black";

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const onClick = (e: MouseEvent) => {
      if (e.target === d) d.close(); // backdrop click
    };
    d.addEventListener("click", onClick);
    return () => d.removeEventListener("click", onClick);
  }, []);

  return (
    <>
      <span className="group relative inline-flex">
        <button
          type="button"
          onClick={open}
          aria-haspopup="dialog"
          className="inline-flex h-9 items-center gap-2 rounded-lg px-2.5 text-[13px] font-medium text-fg-muted transition-colors hover:bg-muted hover:text-fg nav:px-3"
        >
          <Glyph name="download-simple" size={18} />
          <span className="hidden nav:inline">Download all</span>
          <span className="sr-only nav:hidden">Download all icons</span>
        </button>
        <span
          aria-hidden
          className="pointer-events-none absolute right-0 top-full z-40 mt-2 whitespace-nowrap rounded-lg bg-fg px-2.5 py-1.5 text-[12px] font-medium text-bg opacity-0 shadow-sm transition-opacity md:group-hover:opacity-100 md:group-has-[:focus-visible]:opacity-100 nav:hidden"
        >
          Download all
        </span>
      </span>

      <dialog
        ref={dialog}
        aria-labelledby="download-all-title"
        className="m-auto w-[min(480px,calc(100vw-32px))] rounded-2xl border border-line bg-bg p-0 text-fg shadow-[var(--shadow)] backdrop:bg-black/40"
      >
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <h2 id="download-all-title" className="text-[18px] font-semibold tracking-[-0.02em]">
              Download all icons
            </h2>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label="Close"
              className="-mr-2 -mt-1 grid size-8 place-items-center rounded-lg text-fg-muted hover:bg-muted hover:text-fg"
            >
              <Glyph name="cancel" size={16} />
            </button>
          </div>
          <p className="mt-2 text-[14px] leading-relaxed text-fg-muted">
            All {ICONS.length.toLocaleString("en-US")} icons in Solid, Stroke and Twotone, as SVG and 512&nbsp;px PNG, in one
            ZIP file (v{SITE.version}).
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            {VARIANTS.map((v) => {
              const primary = v.id === preferred;
              return (
                <a
                  key={v.id}
                  href={info?.[v.id].file ?? `/downloads/lite-icons-v${SITE.version}-${v.id}.zip`}
                  download={FILE_NAME}
                  data-variant={v.id}
                  onClick={() => {
                    track({ e: "download_all", v: v.id });
                    setTimeout(() => dialog.current?.close(), 0);
                  }}
                  className={`flex flex-col items-center gap-1 rounded-xl border px-3 py-3 text-center transition-colors ${
                    primary
                      ? "border-fg bg-fg text-bg hover:opacity-90"
                      : "border-line text-fg hover:border-line-strong hover:bg-muted"
                  }`}
                >
                  <span className="text-[14px] font-semibold">{v.label}</span>
                  <span className={`text-[12px] ${primary ? "text-bg/70" : "text-fg-muted"}`}>
                    {v.note}
                    {info ? ` · ${mb(info[v.id].bytes)}` : ""}
                  </span>
                </a>
              );
            })}
          </div>
          <p className="mt-4 text-[12px] text-fg-subtle">
            Free with credit under the Lite Icons License. The version matching your current theme is highlighted.
          </p>
        </div>
      </dialog>
    </>
  );
}
