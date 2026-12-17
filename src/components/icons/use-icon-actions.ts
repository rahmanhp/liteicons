"use client";

import { useToast } from "@/components/toast";
import { en as copy } from "@/content/en";
import { downloadBlob, svgToPng, toJsx, toSvg, type IconMeta, type IconStyle } from "@/lib/icons";

const t = copy.detail;

/** The theme's text color, for files that need a real color where the page uses currentColor (PNG). */
export function themeInk() {
  return getComputedStyle(document.body).color || "#0a0a0a";
}

/**
 * Copy and download actions for one icon in one style, size and color (`""` = automatic). Shared by the browser's
 * detail panel and the icon page; every action confirms with a toast.
 */
export function useIconActions(icon: IconMeta, style: IconStyle, size: number, color: string, body: string | undefined) {
  const toast = useToast();
  const fill = color || "currentColor";
  const svg = body ? toSvg(body, { size, color: fill }) : "";
  const jsx = body ? toJsx(icon, body, { size, color: fill, style }) : "";
  const file = `${icon.slug}-${style}`;

  const copyText = async (text: string, what: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.show(t.toastCopied(what));
    } catch {
      toast.show(t.clipboardFailed, "danger");
    }
  };

  return {
    svg,
    jsx,
    ready: Boolean(body),
    copyText,
    copySvg: () => copyText(svg, t.svg),
    copyJsx: () => copyText(jsx, "JSX"),
    downloadSvg: () => {
      downloadBlob(new Blob([svg], { type: "image/svg+xml" }), `${file}.svg`);
      toast.show(t.toastDownloaded(t.svg));
    },
    downloadPng: async (scale: number) => {
      if (!body) return;
      try {
        const px = size * scale;
        downloadBlob(await svgToPng(toSvg(body, { size: px, color: color || themeInk() }), px), `${file}@${scale}x.png`);
        toast.show(t.toastDownloaded(t.png(scale)));
      } catch {
        toast.show(t.pngFailed, "danger");
      }
    },
  };
}
