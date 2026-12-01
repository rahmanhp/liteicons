"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { bundle, useBundle } from "@/lib/bundle";
import { ICON_BY_SLUG, STYLE_LABEL, loadStyle, type IconStyle, type StyleData } from "@/lib/icons";
import { track } from "@/lib/track";
import { Glyph } from "./glyph";
import { IconSvg } from "./icon-svg";

/** Header button with the bundle count; opens the bundle ("cart") to review, recolor and download it. */
export function BundleButton() {
  const dialog = useRef<HTMLDialogElement>(null);
  const items = useBundle();
  const [data, setData] = useState<Partial<Record<IconStyle, StyleData>>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const count = items.length;

  // Load the icon data for the styles in the bundle (for the previews).
  useEffect(() => {
    for (const s of new Set(items.map((i) => i.style))) {
      if (data[s]) continue;
      loadStyle(s)
        .then((d) => setData((prev) => ({ ...prev, [s]: d })))
        .catch(() => {});
    }
  }, [items, data]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const onClick = (e: MouseEvent) => {
      if (e.target === d) d.close(); // backdrop click
    };
    d.addEventListener("click", onClick);
    return () => d.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (!confirmClear) return;
    const t = setTimeout(() => setConfirmClear(false), 3000);
    return () => clearTimeout(t);
  }, [confirmClear]);

  const inkForAuto = () => getComputedStyle(document.documentElement).getPropertyValue("--fg").trim() || "#0a0a0a";

  const download = async () => {
    setError(null);
    setBusy("Preparing…");
    try {
      const { downloadBundle } = await import("@/lib/bundle-zip");
      await downloadBundle(items, inkForAuto(), (done, total) => setBusy(`Preparing ${done}/${total}…`));
      track({ e: "bundle_download", n: items.length });
    } catch {
      setError("The ZIP couldn’t be created. Check your connection and try again.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      {/* Icon-only between 768 and 1080px: a tooltip names it, like the theme button. */}
      <span className="group relative inline-flex">
        <button
          type="button"
          onClick={() => dialog.current?.showModal()}
          aria-haspopup="dialog"
          aria-label={`Bundle, ${count} ${count === 1 ? "icon" : "icons"}`}
          className="relative inline-flex h-9 items-center gap-2 rounded-lg px-2.5 text-[13px] font-medium text-fg-muted transition-colors hover:bg-muted hover:text-fg nav:px-3"
        >
          <Glyph name="shopping-bag" size={18} />
          <span className="hidden nav:inline">Bundle</span>
          {count > 0 && (
            <span
              aria-hidden
              data-testid="bundle-count"
              className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-fg px-1 text-[10px] font-semibold tabular-nums text-inverse nav:static nav:h-5 nav:min-w-5 nav:text-[11px]"
            >
              {count}
            </span>
          )}
        </button>
        <span
          aria-hidden
          className="pointer-events-none absolute right-0 top-full z-40 mt-2 whitespace-nowrap rounded-lg bg-fg px-2.5 py-1.5 text-[12px] font-medium text-bg opacity-0 shadow-sm transition-opacity md:group-hover:opacity-100 md:group-has-[:focus-visible]:opacity-100 nav:hidden"
        >
          Bundle
        </span>
      </span>

      <dialog
        ref={dialog}
        aria-labelledby="bundle-title"
        className="m-auto w-[min(560px,calc(100vw-32px))] rounded-2xl border border-line bg-bg p-0 text-fg shadow-[var(--shadow)] backdrop:bg-black/40"
      >
        <div className="flex max-h-[min(720px,calc(100dvh-48px))] flex-col">
          <div className="flex items-start justify-between gap-4 border-b border-line p-5">
            <div>
              <h2 id="bundle-title" className="text-[18px] font-semibold tracking-[-0.02em]">
                Your bundle
              </h2>
              <p className="mt-1 text-[13px] text-fg-muted">
                {count === 0
                  ? "Pick icons one by one, each in its own style and color, and download them together."
                  : `${count} ${count === 1 ? "icon" : "icons"} · SVG and 512 px PNG, each in the color you picked.`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label="Close"
              className="-mr-2 -mt-1 grid size-8 shrink-0 place-items-center rounded-lg text-fg-muted hover:bg-muted hover:text-fg"
            >
              <Glyph name="cancel" size={16} />
            </button>
          </div>

          {count === 0 ? (
            <div className="flex flex-col items-center px-6 py-12 text-center">
              <span className="grid size-12 place-items-center rounded-xl bg-muted text-fg-muted">
                <Glyph name="shopping-bag" size={24} />
              </span>
              <p className="mt-4 text-[14px] font-medium">Your bundle is empty</p>
              <p className="mt-1 max-w-[36ch] text-[13px] text-fg-muted">
                Open any icon, choose its style and color, then select <strong className="font-medium text-fg">Add to bundle</strong>.
              </p>
              <Link
                href="/"
                onClick={() => dialog.current?.close()}
                className="mt-5 inline-flex h-10 items-center rounded-lg bg-fg px-4 text-[13px] font-medium text-inverse hover:opacity-90"
              >
                Browse icons
              </Link>
            </div>
          ) : (
            <ul className="min-h-0 flex-1 divide-y divide-line overflow-y-auto scrollbar-thin" aria-label="Icons in your bundle">
              {items.map((item) => {
                const icon = ICON_BY_SLUG.get(item.slug)!;
                const body = data[item.style]?.[item.slug];
                const label = `${icon.name} (${STYLE_LABEL[item.style]})`;
                return (
                  <li key={`${item.slug}:${item.style}`} className="flex items-center gap-3 px-5 py-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-line bg-surface">
                      {body ? <IconSvg body={body} size={24} color={item.color} /> : <span className="size-6 animate-pulse rounded bg-muted" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-medium">{icon.name}</p>
                      <p className="text-[12px] text-fg-muted">
                        {STYLE_LABEL[item.style]} · {item.color ? <span className="font-mono">{item.color}</span> : "Automatic color"}
                      </p>
                    </div>
                    <label className="relative grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg border border-line hover:border-line-strong">
                      <span className="sr-only">Color for {label}</span>
                      <span
                        aria-hidden
                        className="size-5 rounded-md border border-line"
                        style={{ background: item.color || "var(--fg)" }}
                      />
                      <input
                        type="color"
                        value={item.color || "#0a0a0a"}
                        onChange={(e) => bundle.setColor(item.slug, item.style, e.target.value.toLowerCase())}
                        className="absolute inset-0 size-full cursor-pointer opacity-0"
                      />
                    </label>
                    {item.color && (
                      <button
                        type="button"
                        onClick={() => bundle.setColor(item.slug, item.style, "")}
                        aria-label={`Auto color for ${label}`}
                        className="hidden h-9 shrink-0 items-center rounded-lg px-2 text-[12px] font-medium text-fg-muted hover:bg-muted hover:text-fg sm:inline-flex"
                      >
                        Auto
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => bundle.remove(item.slug, item.style)}
                      aria-label={`Remove ${label}`}
                      className="grid size-9 shrink-0 place-items-center rounded-lg text-fg-muted hover:bg-muted hover:text-fg"
                    >
                      <Glyph name="trash" size={18} />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {count > 0 && (
            <div className="border-t border-line p-5">
              {error && (
                <p role="alert" className="mb-3 text-[13px] text-fg">
                  {error}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => (confirmClear ? (bundle.clear(), setConfirmClear(false)) : setConfirmClear(true))}
                  className="inline-flex h-10 items-center rounded-lg px-3 text-[13px] font-medium text-fg-muted hover:bg-muted hover:text-fg"
                >
                  {confirmClear ? `Remove all ${count} icons?` : "Clear bundle"}
                </button>
                <button
                  type="button"
                  onClick={download}
                  disabled={!!busy}
                  className="ml-auto inline-flex h-10 items-center gap-2 rounded-lg bg-fg px-4 text-[13px] font-medium text-inverse hover:opacity-90 disabled:opacity-60"
                >
                  <Glyph name="download-simple" size={16} />
                  {busy ?? "Download ZIP"}
                </button>
              </div>
              <p className="mt-3 text-[12px] text-fg-subtle">
                Saved in this browser only. Free with credit under the{" "}
                <Link href="/license" onClick={() => dialog.current?.close()} className="underline underline-offset-2 hover:text-fg">
                  Lite Icons License
                </Link>
                .
              </p>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
