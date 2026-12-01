"use client";

import { BUNDLE_MAX, bundle, useBundle } from "@/lib/bundle";
import type { IconStyle } from "@/lib/icons";
import { track } from "@/lib/track";
import { Glyph } from "./glyph";

/**
 * Adds the icon in its current style and color to the bundle, updates the color if it's already there,
 * or removes it. Shows which of the three applies.
 */
export function AddToBundle({
  slug,
  style,
  color,
  onToast,
  className = "",
}: {
  slug: string;
  style: IconStyle;
  /** Hex color, or "" for automatic. */
  color: string;
  onToast?: (message: string, tone?: "success" | "error") => void;
  className?: string;
}) {
  const items = useBundle();
  const current = items.find((i) => i.slug === slug && i.style === style);
  const normalized = color.toLowerCase();
  const state = !current ? "add" : current.color === normalized ? "remove" : "update";

  const onClick = () => {
    if (state === "remove") {
      bundle.remove(slug, style);
      onToast?.("Removed from bundle");
      return;
    }
    if (!bundle.add({ slug, style, color: normalized })) {
      onToast?.(`Your bundle is full (${BUNDLE_MAX} icons). Download it or remove some icons first.`, "error");
      return;
    }
    if (state === "add") track({ e: "add_bundle", slug, style });
    onToast?.(state === "update" ? "Bundle color updated" : `Added to bundle (${items.length + 1})`);
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={state === "remove"}
      className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg border text-[13px] font-medium transition-[background-color,border-color,transform] duration-150 active:scale-[0.98] ${
        state === "remove" ? "border-fg bg-muted hover:bg-surface" : "border-line hover:border-line-strong hover:bg-surface"
      } ${className}`}
    >
      <Glyph name={state === "add" ? "plus" : state === "update" ? "shopping-bag" : "check"} size={16} />
      {state === "add" ? "Add to bundle" : state === "update" ? "Update color in bundle" : "In bundle · Remove"}
    </button>
  );
}
