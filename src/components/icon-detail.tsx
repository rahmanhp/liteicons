"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ICONS,
  STYLES,
  STYLE_LABEL,
  componentName,
  downloadBlob,
  loadStyle,
  svgToPng,
  toJsx,
  toSvg,
  type IconMeta,
  type IconStyle,
  type StyleData,
} from "@/lib/icons";
import { track } from "@/lib/track";
import { AddToBundle } from "./add-to-bundle";
import { Glyph } from "./glyph";
import { IconSvg } from "./icon-svg";
import { Segmented } from "./segmented";

type Props = {
  icon: IconMeta;
  style: IconStyle;
  size: number;
  color: string;
  data: Partial<Record<IconStyle, StyleData>>;
  onStyleChange: (s: IconStyle) => void;
  onSelect: (slug: string) => void;
  onClose: () => void;
  onToast: (message: string, tone?: "success" | "error") => void;
};

export function IconDetail({ icon, style, size, color, data, onStyleChange, onSelect, onClose, onToast }: Props) {
  const [tab, setTab] = useState<"svg" | "jsx">("svg");
  const [copied, setCopied] = useState<string | null>(null);
  const [variants, setVariants] = useState<Partial<Record<IconStyle, StyleData>>>({});
  const panelRef = useRef<HTMLElement>(null);

  // Load the other styles so all three variants can be previewed side by side.
  useEffect(() => {
    let alive = true;
    for (const s of STYLES) {
      loadStyle(s)
        .then((d) => alive && setVariants((v) => (v[s] ? v : { ...v, [s]: d })))
        .catch(() => {});
    }
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    panelRef.current?.scrollTo({ top: 0 });
  }, [icon.slug]);

  const all = { ...variants, ...data };
  const body = all[style]?.[icon.slug];
  const fill = color || "currentColor";
  const svg = body ? toSvg(body, { size, color: fill }) : "";
  const jsx = body ? toJsx(icon, body, { size, color: fill }) : "";

  const related = useMemo(
    () => ICONS.filter((i) => i.category === icon.category && i.slug !== icon.slug).slice(0, 18),
    [icon],
  );

  const copy = async (id: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      track({ e: id.endsWith("jsx") ? "copy_jsx" : "copy_svg", slug: icon.slug, style });
      setCopied(id);
      onToast(`${label} copied`);
      setTimeout(() => setCopied((c) => (c === id ? null : c)), 1400);
    } catch {
      onToast("Couldn’t access the clipboard. Select the code below and copy it manually.", "error");
    }
  };

  const downloadPng = async () => {
    if (!body) return;
    try {
      // PNG needs a concrete color; "currentColor" would render black.
      const ink = color || getComputedStyle(document.documentElement).getPropertyValue("--fg").trim() || "#0a0a0a";
      const blob = await svgToPng(toSvg(body, { size: 512, color: ink }), 512);
      downloadBlob(blob, `${icon.slug}-${style}.png`);
      track({ e: "download_png", slug: icon.slug, style });
      onToast("PNG downloaded");
    } catch {
      onToast("PNG export failed. Try downloading the SVG instead.", "error");
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={onClose} aria-hidden />
      <aside
        ref={panelRef}
        aria-label={`${icon.name} details`}
        className="fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] overflow-y-auto rounded-t-2xl border-t border-line bg-bg px-4 pb-8 pt-4 shadow-pop scrollbar-thin motion-safe:animate-[sheet-in_240ms_var(--ease-out-soft)] lg:sticky lg:top-[129px] lg:z-0 lg:h-[calc(100dvh-129px)] lg:max-h-none lg:w-[340px] lg:shrink-0 lg:animate-none lg:rounded-none lg:border-l lg:border-t-0 lg:bg-transparent lg:px-0 lg:py-6 lg:pl-6 lg:shadow-none"
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line-strong lg:hidden" aria-hidden />

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate text-[20px] font-semibold tracking-[-0.02em]">{icon.name}</h2>
            <p className="mt-1 text-[13px] text-fg-muted">
              {icon.category} · <span className="font-mono text-[12px]">{icon.slug}</span>
            </p>
            <Link
              href={`/icons/${icon.slug}`}
              className="mt-2 inline-flex items-center gap-1 text-[12px] font-medium text-fg-muted underline-offset-4 hover:text-fg hover:underline"
            >
              Open icon page
              <Glyph name="arrow-right" size={14} />
            </Link>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="grid size-8 shrink-0 place-items-center rounded-lg text-fg-muted transition-colors hover:bg-muted hover:text-fg"
          >
            <Glyph name="cancel" size={18} />
          </button>
        </div>

        {/* Preview on the 24px keyline grid */}
        <div className="relative mt-5 grid aspect-[16/10] place-items-center lg:aspect-[4/3] overflow-hidden rounded-xl border border-line bg-surface">
          <svg aria-hidden className="absolute inset-0 m-auto size-[144px] text-line-strong lg:size-[192px]" viewBox="0 0 24 24">
            <defs>
              <pattern id="px" width="1" height="1" patternUnits="userSpaceOnUse">
                <path d="M1 0H0V1" fill="none" stroke="currentColor" strokeWidth="0.04" />
              </pattern>
            </defs>
            <rect width="24" height="24" fill="url(#px)" />
            <rect x="2" y="2" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="0.06" strokeDasharray="0.3 0.3" />
          </svg>
          {body ? (
            <IconSvg body={body} size={192} color={color} className="relative size-[144px] lg:size-[192px]" />
          ) : (
            <span className="size-24 animate-pulse rounded-2xl bg-muted" />
          )}
          <span className="absolute bottom-2 right-3 text-[11px] tabular-nums text-fg-subtle">24 × 24</span>
        </div>

        {/* Style variants */}
        <div className="mt-3 grid grid-cols-3 gap-2" role="radiogroup" aria-label="Style">
          {STYLES.map((s) => {
            const b = all[s]?.[icon.slug];
            return (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={style === s}
                onClick={() => onStyleChange(s)}
                className="flex flex-col items-center gap-2 rounded-lg border border-line py-3 text-[12px] text-fg-muted transition-colors hover:border-line-strong hover:text-fg aria-checked:border-fg aria-checked:text-fg"
              >
                {b ? <IconSvg body={b} size={24} color={color} /> : <span className="size-6 animate-pulse rounded bg-muted" />}
                {STYLE_LABEL[s]}
              </button>
            );
          })}
        </div>

        {/* Actions */}
        <div className="mt-5 grid grid-cols-2 gap-2">
          <ActionButton primary disabled={!body} onClick={() => copy("svg", svg, "SVG")} icon={copied === "svg" ? "check" : "copy"}>
            {copied === "svg" ? "Copied" : "Copy SVG"}
          </ActionButton>
          <ActionButton disabled={!body} onClick={() => copy("jsx", jsx, "React component")} icon={copied === "jsx" ? "check" : "code"}>
            {copied === "jsx" ? "Copied" : "Copy JSX"}
          </ActionButton>
          <ActionButton
            disabled={!body}
            onClick={() => {
              downloadBlob(new Blob([svg], { type: "image/svg+xml" }), `${icon.slug}-${style}.svg`);
              track({ e: "download_svg", slug: icon.slug, style });
              onToast("SVG downloaded");
            }}
            icon="download-simple"
          >
            SVG
          </ActionButton>
          <ActionButton disabled={!body} onClick={downloadPng} icon="image">
            PNG 512
          </ActionButton>
        </div>
        <AddToBundle slug={icon.slug} style={style} color={color} onToast={onToast} className="mt-2 w-full" />

        {/* Code */}
        <div className="mt-6 overflow-hidden rounded-xl border border-line">
          <div className="flex items-center justify-between border-b border-line bg-surface px-2 py-1.5">
            <Segmented
              size="sm"
              label="Code format"
              value={tab}
              onChange={setTab}
              options={[
                { value: "svg", label: "SVG" },
                { value: "jsx", label: "React" },
              ]}
            />
            <button
              type="button"
              disabled={!body}
              onClick={() => (tab === "svg" ? copy("code-svg", svg, "SVG") : copy("code-jsx", jsx, "React component"))}
              className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-[12px] font-medium text-fg-muted transition-colors hover:bg-muted hover:text-fg disabled:opacity-40"
            >
              <Glyph name={copied?.startsWith("code") ? "check" : "copy"} size={14} />
              {copied?.startsWith("code") ? "Copied" : "Copy"}
            </button>
          </div>
          <pre tabIndex={0} className="max-h-56 overflow-y-auto whitespace-pre-wrap p-3 font-mono [overflow-wrap:anywhere] text-[11.5px] leading-relaxed text-fg-muted scrollbar-thin">
            <code>{tab === "svg" ? svg.replace(/></g, ">\n<") : jsx}</code>
          </pre>
          {tab === "jsx" && (
            <p className="border-t border-line px-3 py-2 text-[12px] text-fg-subtle">
              Exports <span className="font-mono text-fg-muted">{componentName(icon)}</span>. Pass <span className="font-mono">className</span> or any SVG prop.
            </p>
          )}
        </div>

        {related.length > 0 && (
          <div className="mt-6">
            <h3 className="mb-2 text-[13px] font-semibold">More in {icon.category}</h3>
            <div className="grid grid-cols-6 gap-1">
              {related.map((r) => {
                const b = all[style]?.[r.slug];
                return (
                  <button
                    key={r.slug}
                    type="button"
                    title={r.name}
                    aria-label={r.name}
                    onClick={() => onSelect(r.slug)}
                    className="grid aspect-square place-items-center rounded-lg text-fg-muted transition-colors hover:bg-muted hover:text-fg"
                  >
                    {b ? <IconSvg body={b} size={20} /> : <span className="size-5 rounded bg-muted" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </aside>
    </>
  );
}

function ActionButton({
  children,
  icon,
  onClick,
  primary,
  disabled,
}: {
  children: React.ReactNode;
  icon: "copy" | "check" | "code" | "download-simple" | "image";
  onClick: () => void;
  primary?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg text-[13px] font-medium transition-[background-color,border-color,transform] duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 ${
        primary ? "bg-fg text-inverse hover:opacity-90" : "border border-line hover:border-line-strong hover:bg-surface"
      }`}
    >
      <Glyph name={icon} size={16} />
      {children}
    </button>
  );
}
