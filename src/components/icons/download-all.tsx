"use client";

import { CheckCircleStrokeIcon, DownloadSimpleStrokeIcon } from "@liteds/icons-react";
import { Button } from "@liteds/react/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@liteds/react/dialog";
import { useState } from "react";
import { en as copy } from "@/content/en";
import { ICONS } from "@/lib/icons";
import { SITE } from "@/lib/site";
import { isDarkTheme } from "@/lib/theme";
import { cn } from "@/lib/cn";

const t = copy.downloadAll;

type Variant = "black" | "white";
type Info = Record<Variant, { file: string; bytes: number }>;

const fileOf = (variant: Variant) => `/downloads/lite-icons-v${SITE.version}-${variant}.zip`;

/**
 * Figma `Download all`: every icon in the three styles as SVG and 512px PNG in one ZIP (made at build time), in black or
 * white. The version that matches the theme is picked when the dialog opens.
 */
export function DownloadAll({ className }: { className?: string }) {
  const [variant, setVariant] = useState<Variant>("black");
  const [info, setInfo] = useState<Info | null>(null);

  const onOpenChange = (open: boolean) => {
    if (!open) return;
    setVariant(isDarkTheme() ? "white" : "black");
    if (!info)
      fetch("/downloads/manifest.json")
        .then((res) => (res.ok ? res.json() : null))
        .then((data: Info | null) => data && setInfo(data))
        .catch(() => {});
  };

  return (
    <Dialog onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className={className}>
          <DownloadSimpleStrokeIcon aria-hidden="true" />
          {copy.browser.downloadAll}
        </Button>
      </DialogTrigger>
      <DialogContent size="md" closeLabel={t.close}>
        <DialogHeader>
          <DialogTitle>{t.title}</DialogTitle>
          <DialogDescription>{t.text(ICONS.length)}</DialogDescription>
        </DialogHeader>
        <div role="radiogroup" aria-label={t.choose} className="grid grid-cols-2 gap-3">
          {(["black", "white"] as const).map((id) => {
            const selected = variant === id;
            const size = info ? (info[id].bytes / 1e6).toFixed(1) : null;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setVariant(id)}
                className={cn(
                  "flex items-start justify-between gap-2 rounded-lg border p-4 text-left transition-colors",
                  selected ? "border-link bg-primary-subtle" : "border-line hover:bg-muted",
                )}
              >
                <span className="flex flex-col gap-1">
                  <span className={cn("text-body font-medium", selected ? "text-link" : "text-fg")}>{t[id].title}</span>
                  <span className="text-caption text-fg-muted">{size ? t.size(t[id].text, size) : t[id].text}</span>
                </span>
                {selected && <CheckCircleStrokeIcon aria-hidden="true" className="size-4 shrink-0 text-link" />}
              </button>
            );
          })}
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-caption text-fg-muted sm:max-w-70">{t.note}</p>
          <Button asChild>
            <a href={info?.[variant].file ?? fileOf(variant)} download={`lite-icons-v${SITE.version}.zip`}>
              <DownloadSimpleStrokeIcon aria-hidden="true" />
              {t.download}
            </a>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
