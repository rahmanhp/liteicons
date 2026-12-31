"use client";

import { DownloadSimpleStrokeIcon, ShoppingBagStrokeIcon, TrashStrokeIcon } from "@liteds/icons-react";
import { Badge } from "@liteds/react/badge";
import { Button } from "@liteds/react/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@liteds/react/dialog";
import { EmptyState, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from "@liteds/react/empty-state";
import { IconButton } from "@liteds/react/icon-button";
import { ToggleGroup, ToggleGroupItem } from "@liteds/react/toggle-group";
import NextLink from "@/components/site/link";
import { useEffect, useState } from "react";
import { IconSvg } from "@/components/icon-svg";
import { en as copy } from "@/content/en";
import { bundle, useBundle, type BundleItem } from "@/lib/bundle";
import { ICON_BY_SLUG, STYLE_LABEL, loadStyle, type IconStyle, type StyleData } from "@/lib/icons";
import { themeInk } from "./use-icon-actions";

const t = copy.bundle;

/**
 * Figma `Bundle`: the toolbar button with the count, and the dialog to review the icons picked one by one (each in its
 * own style and color), recolor them and download them as one ZIP. Built in the browser; nothing is sent anywhere.
 */
export function BundleDialog() {
  const items = useBundle();
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<Partial<Record<IconStyle, StyleData>>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const count = items.length;

  // Drawings for the styles in the bundle, loaded once the dialog opens.
  useEffect(() => {
    if (!open) return;
    for (const style of new Set(items.map((item) => item.style))) {
      if (!data[style]) loadStyle(style).then((d) => setData((prev) => ({ ...prev, [style]: d })), () => {});
    }
  }, [open, items, data]);

  useEffect(() => {
    if (!confirmClear) return;
    const timer = setTimeout(() => setConfirmClear(false), 3000);
    return () => clearTimeout(timer);
  }, [confirmClear]);

  const download = async () => {
    setError(false);
    setBusy(t.preparing);
    try {
      const { downloadBundle } = await import("@/lib/bundle-zip");
      await downloadBundle(items, themeInk(), (done, total) => setBusy(t.progress(done, total)));
    } catch {
      setError(true);
    } finally {
      setBusy(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary" aria-label={copy.browser.bundleCount(count)}>
          <ShoppingBagStrokeIcon aria-hidden="true" />
          {copy.browser.bundle}
          {count > 0 && (
            <Badge size="sm" data-testid="bundle-count" aria-hidden="true" className="tabular-nums">
              {count}
            </Badge>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent size="lg" closeLabel={t.close}>
        <DialogHeader>
          <DialogTitle>{t.title}</DialogTitle>
          {count > 0 && <DialogDescription>{t.summary(count)}</DialogDescription>}
        </DialogHeader>

        {count === 0 ? (
          <EmptyState>
            <EmptyStateIcon>
              <ShoppingBagStrokeIcon />
            </EmptyStateIcon>
            <EmptyStateTitle>{t.emptyTitle}</EmptyStateTitle>
            <EmptyStateDescription>{t.empty}</EmptyStateDescription>
            <BrowseLink onClick={() => setOpen(false)} />
          </EmptyState>
        ) : (
          <>
            <ul aria-label={t.list} className="min-h-0 flex-1 divide-y divide-line overflow-y-auto rounded-lg border border-line">
              {items.map((item) => (
                <BundleRow key={`${item.slug}:${item.style}`} item={item} body={data[item.style]?.[item.slug]} />
              ))}
            </ul>
            {error && (
              <p role="alert" className="text-small text-danger">
                {t.failed}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Button
                variant="secondary"
                onClick={() => (confirmClear ? (bundle.clear(), setConfirmClear(false)) : setConfirmClear(true))}
              >
                {confirmClear ? t.confirmClear(count) : t.clear}
              </Button>
              <Button onClick={download} disabled={Boolean(busy)}>
                <DownloadSimpleStrokeIcon aria-hidden="true" />
                {busy ?? t.download}
              </Button>
            </div>
            <p className="text-caption text-fg-muted">{t.note}</p>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

/** The empty bundle's way on: to the icon browser (closing the dialog when it is already there). */
function BrowseLink({ onClick }: { onClick: () => void }) {
  return (
    <Button asChild>
      <NextLink href="/icons" onClick={onClick}>
        {t.browse}
      </NextLink>
    </Button>
  );
}

function BundleRow({ item, body }: { item: BundleItem; body?: string }) {
  const icon = ICON_BY_SLUG.get(item.slug)!;
  const style = STYLE_LABEL[item.style];
  return (
    <li className="flex items-center gap-3 p-3 sm:px-4">
      <span className="grid size-10 shrink-0 place-items-center rounded-md border border-line bg-bg text-fg">
        {body ? <IconSvg body={body} size={20} color={item.color} /> : <span className="size-5 animate-pulse rounded-sm bg-muted" />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-small font-medium text-fg">{icon.name}</p>
        <p className="truncate text-caption text-fg-muted">
          {style} · {item.color ? t.customColor : t.followsText}
        </p>
      </div>
      <label className="relative size-6 shrink-0 cursor-pointer">
        <span
          aria-hidden="true"
          className="block size-6 rounded-sm border border-line bg-fg"
          style={item.color ? { background: item.color } : undefined}
        />
        <input
          type="color"
          value={item.color || "#0a0a0a"}
          onChange={(event) => bundle.setColor(item.slug, item.style, event.target.value.toLowerCase())}
          aria-label={t.colorOf(`${icon.name} (${style})`)}
          className="absolute inset-0 size-full cursor-pointer opacity-0"
        />
      </label>
      <ToggleGroup
        type="single"
        size="sm"
        value={item.color ? "custom" : "auto"}
        onValueChange={(value) => {
          if (value === "auto") bundle.setColor(item.slug, item.style, "");
          if (value === "custom" && !item.color) bundle.setColor(item.slug, item.style, "#0a0a0a");
        }}
        aria-label={t.colorOf(`${icon.name} (${style})`)}
        className="hidden sm:inline-flex"
      >
        <ToggleGroupItem value="auto">{t.auto}</ToggleGroupItem>
        <ToggleGroupItem value="custom">{t.custom}</ToggleGroupItem>
      </ToggleGroup>
      <IconButton variant="ghost" size="sm" aria-label={t.remove(`${icon.name} (${style})`)} onClick={() => bundle.remove(item.slug, item.style)}>
        <TrashStrokeIcon aria-hidden="true" />
      </IconButton>
    </li>
  );
}
