"use client";

import { CodeStrokeIcon, CopyStrokeIcon, DownloadSimpleStrokeIcon } from "@liteds/icons-react";
import { Badge } from "@liteds/react/badge";
import { Button } from "@liteds/react/button";
import { ToggleGroup, ToggleGroupItem } from "@liteds/react/toggle-group";
import NextLink from "next/link";
import { useState } from "react";
import { IconSvg } from "@/components/icon-svg";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { STYLE_ORDER, STYLE_LABEL, type IconMeta, type IconStyle } from "@/lib/icons";
import { AddToBundle } from "./add-to-bundle";
import { ColorField } from "./color-field";
import { useIconActions } from "./use-icon-actions";

const t = copy.detail;
const SIZES = [16, 20, 24, 32, 48];

/**
 * Figma `Icon detail`, top: the large preview with the three styles under it, and beside it the name, size, color,
 * copy, bundle and download actions and the tags. The drawings come with the page (read at build time).
 */
export function IconPageTool({ icon, bodies }: { icon: IconMeta; bodies: Record<IconStyle, string> }) {
  const [style, setStyle] = useState<IconStyle>("stroke");
  const [size, setSize] = useState(24);
  const [color, setColor] = useState("");
  const actions = useIconActions(icon, style, size, color, bodies[style]);

  return (
    <div className="mt-8 grid gap-10 md:grid-cols-2 lg:gap-12">
      <div className="flex flex-col gap-3">
        <div className="grid aspect-[4/3] place-items-center rounded-lg border border-line bg-surface text-fg">
          <IconSvg body={bodies[style]} size={96} color={color} className="size-24 sm:size-32" />
        </div>
        <div role="radiogroup" aria-label={t.styles} className="grid grid-cols-3 gap-3">
          {STYLE_ORDER.map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={style === s}
              aria-label={t.styleName(icon.name, STYLE_LABEL[s])}
              onClick={() => setStyle(s)}
              className="flex flex-col items-center gap-2 rounded-lg border border-line py-4 text-caption text-fg-muted transition-colors hover:bg-muted aria-checked:border-link aria-checked:bg-primary-subtle aria-checked:text-link"
            >
              <IconSvg body={bodies[s]} size={24} color={style === s ? undefined : color} className={style === s ? "text-link" : "text-fg"} />
              {STYLE_LABEL[s]}
            </button>
          ))}
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-6">
        <div className="flex flex-col gap-3">
          <h1 className="text-display-mobile text-fg md:text-h1 lg:text-display">{icon.name}</h1>
          <div className="flex flex-wrap gap-1.5">
            <Badge variant="secondary" size="sm">{icon.category}</Badge>
            <Badge variant="secondary" size="sm">{t.styleList}</Badge>
          </div>
          <p className="text-body-lg text-fg-muted">{t.description(icon.name, icon.category)}</p>
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-6">
          <Field label={t.size}>
            <ToggleGroup type="single" value={String(size)} onValueChange={(value) => value && setSize(Number(value))} aria-label={t.size}>
              {SIZES.map((s) => (
                <ToggleGroupItem key={s} value={String(s)} className="min-w-10 tabular-nums">
                  {s}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </Field>
          <Field label={t.color} className="min-w-64 flex-1">
            <div className="flex gap-2">
              <ColorField value={color} onChange={setColor} autoLabel={t.colorAuto} reset={false} className="h-9 min-w-0 flex-1" />
              <Button variant="secondary" disabled={!color} onClick={() => setColor("")}>
                {t.resetColor}
              </Button>
            </div>
          </Field>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button onClick={actions.copySvg}>
            <CopyStrokeIcon aria-hidden="true" />
            {t.copySvg}
          </Button>
          <Button variant="secondary" onClick={actions.copyJsx}>
            <CodeStrokeIcon aria-hidden="true" />
            {t.copyJsx}
          </Button>
          <AddToBundle slug={icon.slug} style={style} color={color} />
        </div>

        <Field label={t.download}>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={actions.downloadSvg}>
              <DownloadSimpleStrokeIcon aria-hidden="true" />
              {t.svg}
            </Button>
            {[1, 2, 4].map((scale) => (
              <Button key={scale} variant="secondary" size="sm" onClick={() => actions.downloadPng(scale)}>
                <DownloadSimpleStrokeIcon aria-hidden="true" />
                {t.png(scale)}
              </Button>
            ))}
          </div>
        </Field>

        {icon.tags && icon.tags.length > 0 && (
          <Field label={t.tags}>
            <ul className="flex flex-wrap gap-1.5">
              {icon.tags.map((tag) => (
                <li key={tag}>
                  <NextLink
                    href={`/icons?q=${encodeURIComponent(tag)}`}
                    className="inline-flex h-6 items-center rounded-full bg-muted px-2.5 text-caption text-fg-muted transition-colors hover:text-fg"
                  >
                    {tag}
                  </NextLink>
                </li>
              ))}
            </ul>
          </Field>
        )}
      </div>
    </div>
  );
}

function Field({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <p className="text-caption font-medium text-fg-muted">{label}</p>
      {children}
    </div>
  );
}
