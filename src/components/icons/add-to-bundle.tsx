"use client";

import { CheckStrokeIcon, ShoppingBagStrokeIcon } from "@liteds/icons-react";
import { Button } from "@liteds/react/button";
import { useToast } from "@/components/toast";
import { en as copy } from "@/content/en";
import { BUNDLE_MAX, bundle, useBundle } from "@/lib/bundle";
import type { IconStyle } from "@/lib/icons";

const t = copy.detail;

/** Adds the icon in its style and color to the bundle, updates the color when it's already there, or removes it. */
export function AddToBundle({ slug, style, color, className }: { slug: string; style: IconStyle; color: string; className?: string }) {
  const toast = useToast();
  const items = useBundle();
  const current = items.find((item) => item.slug === slug && item.style === style);
  const state = !current ? "add" : current.color === color.toLowerCase() ? "remove" : "update";

  const onClick = () => {
    if (state === "remove") {
      bundle.remove(slug, style);
      toast.show(t.toastRemoved);
    } else if (!bundle.add({ slug, style, color: color.toLowerCase() })) {
      toast.show(t.toastFull(BUNDLE_MAX), "danger");
    } else {
      toast.show(state === "add" ? t.toastAdded : t.toastUpdated);
    }
  };

  return (
    <Button variant="secondary" aria-pressed={state === "remove"} onClick={onClick} className={className}>
      {state === "remove" ? <CheckStrokeIcon aria-hidden="true" /> : <ShoppingBagStrokeIcon aria-hidden="true" />}
      {state === "add" ? t.addToBundle : state === "update" ? t.updateInBundle : t.inBundle}
    </Button>
  );
}
