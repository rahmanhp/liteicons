"use client";

import { useState } from "react";
import { STYLES, STYLE_LABEL, downloadBlob, toJsx, toSvg, type IconMeta, type IconStyle } from "@/lib/icons";
import { track } from "@/lib/track";
import { AddToBundle } from "./add-to-bundle";
import { Glyph } from "./glyph";
import { Segmented } from "./segmented";
import { Toast, useToast } from "./toast";

/** Copy/download controls for a single icon page. */
export function IconActions({ icon, bodies }: { icon: IconMeta; bodies: Record<IconStyle, string> }) {
  const [style, setStyle] = useState<IconStyle>("stroke");
  const [tab, setTab] = useState<"svg" | "jsx">("svg");
  const toast = useToast();
  const svg = toSvg(bodies[style]);
  const jsx = toJsx(icon, bodies[style]);

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      track({ e: label === "SVG" ? "copy_svg" : "copy_jsx", slug: icon.slug, style });
      toast.show(`${label} copied`);
    } catch {
      toast.show("Couldn’t access the clipboard. Select the code and copy it manually.", "error");
    }
  };

  return (
    <section className="mt-8 overflow-hidden rounded-2xl border border-line" aria-label="Copy or download">
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-surface p-3">
        <Segmented
          label="Style"
          value={style}
          onChange={setStyle}
          options={STYLES.map((s) => ({ value: s, label: STYLE_LABEL[s] }))}
        />
        <div className="ml-auto flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => copy(svg, "SVG")}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-fg px-4 text-[13px] font-medium text-inverse hover:opacity-90"
          >
            <Glyph name="copy" size={16} /> Copy SVG
          </button>
          <button
            type="button"
            onClick={() => copy(jsx, "React component")}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-bg px-4 text-[13px] font-medium hover:border-line-strong"
          >
            <Glyph name="code" size={16} /> Copy JSX
          </button>
          <button
            type="button"
            onClick={() => {
              downloadBlob(new Blob([svg], { type: "image/svg+xml" }), `${icon.slug}-${style}.svg`);
              track({ e: "download_svg", slug: icon.slug, style });
              toast.show("SVG downloaded");
            }}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-bg px-4 text-[13px] font-medium hover:border-line-strong"
          >
            <Glyph name="download-simple" size={16} /> Download
          </button>
          <AddToBundle slug={icon.slug} style={style} color="" onToast={toast.show} className="bg-bg px-4" />
        </div>
      </div>
      <div className="flex items-center justify-between border-b border-line px-3 py-2">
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
      </div>
      <pre tabIndex={0} className="max-h-72 overflow-y-auto whitespace-pre-wrap p-4 font-mono [overflow-wrap:anywhere] text-[12px] leading-relaxed text-fg-muted scrollbar-thin">
        <code>{tab === "svg" ? svg.replace(/></g, ">\n<") : jsx}</code>
      </pre>
      <Toast message={toast.message} />
    </section>
  );
}
