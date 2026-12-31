"use client";

import { ArrowRightStrokeIcon, CodeStrokeIcon, CopyStrokeIcon, DownloadSimpleStrokeIcon } from "@liteds/icons-react";
import { Badge } from "@liteds/react/badge";
import { Button } from "@liteds/react/button";
import { CodeBlock } from "@liteds/react/code-block";
import { IconButton } from "@liteds/react/icon-button";
import { Sheet, SheetContent, SheetTitle } from "@liteds/react/sheet";
import { ToggleGroup, ToggleGroupItem } from "@liteds/react/toggle-group";
import { CancelStrokeIcon } from "@liteds/icons-react";
import NextLink from "@/components/site/link";
import { useEffect, useRef, useState } from "react";
import { IconSvg } from "@/components/icon-svg";
import { en as copy } from "@/content/en";
import { STYLE_ORDER, STYLE_LABEL, reactUsage, toDataUri, type IconMeta, type IconStyle } from "@/lib/icons";
import { cn } from "@/lib/cn";
import { useWide } from "@/lib/use-wide";
import { AddToBundle } from "./add-to-bundle";
import { useIconActions } from "./use-icon-actions";

const t = copy.detail;
const FORMATS = ["react", "svg", "dataUri"] as const;
type Format = (typeof FORMATS)[number];

type Props = {
  icon: IconMeta;
  style: IconStyle;
  size: number;
  color: string;
  body?: string;
  onStyleChange: (style: IconStyle) => void;
  onClose: () => void;
};

/**
 * Figma `Icons` detail panel: the picked icon with copy, code and download actions. A 336px column beside the grid
 * above 1024px; a bottom sheet below it.
 */
export function IconPanel(props: Props) {
  const wide = useWide();
  if (wide) {
    return (
      <aside
        aria-label={copy.browser.panel(props.icon.name)}
        className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-84 shrink-0 overflow-y-auto border-l border-line px-6 py-8 wide:block"
      >
        <PanelBody {...props} heading={<h2 className="text-h4 text-fg">{props.icon.name}</h2>} />
      </aside>
    );
  }
  return (
    <Sheet open onOpenChange={(open) => !open && props.onClose()}>
      <SheetContent side="bottom" closeLabel={t.close} aria-describedby={undefined} className="max-h-[85dvh] overflow-y-auto focus:outline-none" onOpenAutoFocus={(event) => {
          // Focus the sheet itself, not its first control, so it opens at the top.
          event.preventDefault();
          (event.currentTarget as HTMLElement).focus();
        }}>
        <PanelBody {...props} heading={<SheetTitle>{props.icon.name}</SheetTitle>} />
      </SheetContent>
    </Sheet>
  );
}

function PanelBody({ icon, style, size, color, body, onStyleChange, onClose, heading }: Props & { heading: React.ReactNode }) {
  const wide = useWide();
  const [format, setFormat] = useState<Format>("react");
  const top = useRef<HTMLDivElement>(null);
  const actions = useIconActions(icon, style, size, color, body);
  const code = format === "react" ? reactUsage(icon, style, size) : format === "svg" ? actions.svg : toDataUri(actions.svg);

  useEffect(() => {
    top.current?.parentElement?.scrollTo({ top: 0 });
  }, [icon.slug]);

  return (
    <div ref={top} className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-2">
          {heading}
          <div className="flex flex-wrap gap-1.5">
            <Badge variant="secondary" size="sm">{icon.category}</Badge>
            <Badge variant="secondary" size="sm" className="font-mono">{icon.slug}</Badge>
          </div>
        </div>
        {wide && (
          <IconButton variant="ghost" size="sm" aria-label={t.close} onClick={onClose} className="-mr-2">
            <CancelStrokeIcon aria-hidden="true" />
          </IconButton>
        )}
      </div>

      <div className={cn("grid place-items-center rounded-lg border border-line bg-surface text-fg", wide ? "aspect-[3/2]" : "h-32")}>
        {body ? <IconSvg body={body} size={64} color={color} /> : <span className="size-16 animate-pulse rounded-lg bg-muted" />}
      </div>

      <Field label={t.styles}>
        <ToggleGroup
          type="single"
          value={style}
          onValueChange={(value) => value && onStyleChange(value as IconStyle)}
          aria-label={t.styles}
          className="w-full"
        >
          {STYLE_ORDER.map((s) => (
            <ToggleGroupItem key={s} value={s} className="flex-1">
              {STYLE_LABEL[s]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Field>

      <div className="grid grid-cols-2 gap-2">
        <Button disabled={!actions.ready} onClick={actions.copySvg}>
          <CopyStrokeIcon aria-hidden="true" />
          {t.copySvg}
        </Button>
        <Button variant="secondary" disabled={!actions.ready} onClick={actions.copyJsx}>
          <CodeStrokeIcon aria-hidden="true" />
          {t.copyJsx}
        </Button>
      </div>

      <Field label={t.codeFormat}>
        <ToggleGroup
          type="single"
          value={format}
          onValueChange={(value) => value && setFormat(value as Format)}
          aria-label={t.codeFormat}
          className="w-full"
        >
          {FORMATS.map((f) => (
            <ToggleGroupItem key={f} value={f} className="flex-1">
              {t.formats[f]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <CodeBlock
          code={code}
          title={t.formats[format]}
          copyLabel={copy.docs.code.copy}
          copiedLabel={copy.docs.code.copied}
          className="mt-2 [&_pre]:max-h-48 [&_pre]:whitespace-pre-wrap [&_pre]:[overflow-wrap:anywhere]"
        />
      </Field>

      <Field label={t.download}>
        <div className="grid grid-cols-3 gap-2">
          <Button variant="secondary" size="sm" disabled={!actions.ready} onClick={actions.downloadSvg}>
            <DownloadSimpleStrokeIcon aria-hidden="true" />
            {t.svg}
          </Button>
          {[1, 2].map((scale) => (
            <Button key={scale} variant="secondary" size="sm" disabled={!actions.ready} onClick={() => actions.downloadPng(scale)}>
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
                <Badge variant="secondary" size="sm">{tag}</Badge>
              </li>
            ))}
          </ul>
        </Field>
      )}

      <AddToBundle slug={icon.slug} style={style} color={color} className="w-full" />

      <NextLink
        href={`/icons/${icon.slug}`}
        className="inline-flex items-center justify-center gap-1 self-center text-small font-medium text-link hover:underline"
      >
        {t.openPage}
        <ArrowRightStrokeIcon aria-hidden="true" className="size-4" />
      </NextLink>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-caption font-medium text-fg-muted">{label}</p>
      {children}
    </div>
  );
}
