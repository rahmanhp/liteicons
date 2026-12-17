"use client";

import { CancelStrokeIcon, GridFourStrokeIcon, ListStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-react";
import { Button } from "@liteds/react/button";
import { EmptyState, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from "@liteds/react/empty-state";
import { IconButton } from "@liteds/react/icon-button";
import { Input } from "@liteds/react/input";
import { Kbd } from "@liteds/react/kbd";
import { Slider } from "@liteds/react/slider";
import { ToggleGroup, ToggleGroupItem } from "@liteds/react/toggle-group";
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { IconSvg } from "@/components/icon-svg";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { CATEGORIES, ICONS, ICON_BY_SLUG, STYLES, STYLE_ORDER, STYLE_LABEL, loadStyle, type IconMeta, type IconStyle, type StyleData } from "@/lib/icons";
import { createIconSearch } from "@/lib/search";
import { SITE } from "@/lib/site";
import { BundleDialog } from "./bundle-dialog";
import { ColorField } from "./color-field";
import { DownloadAll } from "./download-all";
import { IconPanel } from "./icon-panel";

const t = copy.browser;
const SIZES = [16, 20, 24, 32, 40, 48];
const DEFAULT = { style: "stroke" as IconStyle, size: 24, view: "grid" as View };
type View = "grid" | "list";

const searchIcons = createIconSearch(ICONS);
const CATEGORY_ORDER = new Map(CATEGORIES.map((c, i) => [c.name, i]));

function readUrl() {
  const p = new URLSearchParams(window.location.search);
  const style = p.get("style") as IconStyle | null;
  const size = Number(p.get("size"));
  const category = p.get("category");
  const icon = p.get("icon");
  const color = p.get("color");
  return {
    query: p.get("q") ?? "",
    style: style && STYLES.includes(style) ? style : DEFAULT.style,
    size: SIZES.includes(size) ? size : DEFAULT.size,
    category: category && CATEGORY_ORDER.has(category) ? category : null,
    selected: icon && ICON_BY_SLUG.has(icon) ? icon : null,
    color: color && /^#[0-9a-f]{6}$/i.test(color) ? color.toLowerCase() : "",
    view: p.get("view") === "list" ? ("list" as View) : DEFAULT.view,
  };
}

/**
 * Figma `Icons` (the browser): Style and Categories on the left (above 1024px; chips below it), the title, search, size,
 * color and the grid in the middle, the picked icon's panel on the right. The state lives in the URL, so every view can
 * be shared; "/" focuses the search, the arrow keys move between icons and Escape closes the panel.
 */
export function IconBrowser() {
  const [query, setQuery] = useState("");
  const [style, setStyle] = useState<IconStyle>(DEFAULT.style);
  const [size, setSize] = useState(DEFAULT.size);
  const [color, setColor] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [view, setView] = useState<View>(DEFAULT.view);
  const [data, setData] = useState<Partial<Record<IconStyle, StyleData>>>({});
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const deferredQuery = useDeferredValue(query);
  const q = deferredQuery.trim();

  // The page is static, so the URL can only be read after hydration; this one-time restore is intended.
  useEffect(() => {
    const s = readUrl();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from the URL after hydration
    setQuery(s.query);
    setStyle(s.style);
    setSize(s.size);
    setCategory(s.category);
    setSelected(s.selected);
    setColor(s.color);
    setView(s.view);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const p = new URLSearchParams();
    if (query) p.set("q", query);
    if (category) p.set("category", category);
    if (style !== DEFAULT.style) p.set("style", style);
    if (size !== DEFAULT.size) p.set("size", String(size));
    if (color) p.set("color", color);
    if (view !== DEFAULT.view) p.set("view", view);
    if (selected) p.set("icon", selected);
    const next = `${window.location.pathname}${p.size ? `?${p}` : ""}`;
    if (next !== window.location.pathname + window.location.search) window.history.replaceState(null, "", next + window.location.hash);
  }, [ready, query, category, style, size, color, view, selected]);

  const fetchStyle = useCallback((s: IconStyle) => {
    loadStyle(s).then(
      (d) => {
        setFailed(false);
        setData((prev) => ({ ...prev, [s]: d }));
      },
      () => setFailed(true),
    );
  }, []);

  useEffect(() => {
    if (ready) fetchStyle(style);
  }, [ready, style, fetchStyle]);

  const bodies = data[style];

  const results: IconMeta[] = useMemo(() => {
    const base = q ? searchIcons(q) : [...ICONS].sort((a, b) => CATEGORY_ORDER.get(a.category)! - CATEGORY_ORDER.get(b.category)!);
    return category ? base.filter((icon) => icon.category === category) : base;
  }, [q, category]);

  // Rendered in chunks (one per category when browsing everything) so off-screen chunks skip layout and paint.
  const chunks = useMemo(() => {
    if (q || category) return [{ key: "results", icons: results }];
    return CATEGORIES.map((c) => ({ key: c.name, icons: results.filter((icon) => icon.category === c.name) }));
  }, [q, category, results]);

  const selectedIcon = selected ? (ICON_BY_SLUG.get(selected) ?? null) : null;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const typing = event.target instanceof HTMLElement && event.target.closest("input, textarea, select, [contenteditable]");
      if (event.key === "/" && !typing) {
        event.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
      } else if (event.key === "Escape" && !typing && selected && !document.querySelector("[role=dialog]")) {
        const slug = selected;
        setSelected(null);
        requestAnimationFrame(() => gridRef.current?.querySelector<HTMLElement>(`[data-slug="${slug}"]`)?.focus());
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  const onGridKeyDown = (event: React.KeyboardEvent) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    const tiles = Array.from(gridRef.current?.querySelectorAll<HTMLElement>("[data-slug]") ?? []);
    const index = tiles.indexOf(document.activeElement as HTMLElement);
    if (index < 0) return;
    event.preventDefault();
    let next = index;
    if (event.key === "ArrowLeft") next = index - 1;
    if (event.key === "ArrowRight") next = index + 1;
    if (event.key === "ArrowUp") next = view === "list" ? index - 1 : (findVertical(tiles, index, -1) ?? index);
    if (event.key === "ArrowDown") next = view === "list" ? index + 1 : (findVertical(tiles, index, 1) ?? index);
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = tiles.length - 1;
    const target = tiles[Math.min(tiles.length - 1, Math.max(0, next))];
    target.focus();
    target.scrollIntoView({ block: "nearest" });
    if (selected) setSelected(target.dataset.slug!);
  };

  const clearSearch = () => {
    setQuery("");
    setCategory(null);
    searchRef.current?.focus();
  };

  const summary = q ? t.forQuery(results.length, q) : category ? t.showing(results.length, category) : t.showingAll(ICONS.length);

  const styleToggle = (
    <ToggleGroup
      type="single"
      value={style}
      onValueChange={(value) => value && setStyle(value as IconStyle)}
      aria-label={t.style}
      className="w-full"
    >
      {STYLE_ORDER.map((s) => (
        <ToggleGroupItem key={s} value={s} className="flex-1">
          {STYLE_LABEL[s]}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );

  return (
    <div className="flex flex-1">
      <aside aria-label={t.filters} className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-62 shrink-0 overflow-y-auto border-r border-line px-4 py-8 wide:block">
        <p className="mb-2 text-caption font-medium text-fg-muted">{t.style}</p>
        {styleToggle}
        <p className="mt-8 mb-2 text-caption font-medium text-fg-muted">{t.categories}</p>
        <ul className="flex flex-col gap-0.5">
          {[{ name: null as string | null, count: ICONS.length }, ...CATEGORIES].map((c) => (
            <li key={c.name ?? "all"}>
              <button
                type="button"
                onClick={() => setCategory(c.name)}
                aria-current={category === c.name ? "true" : undefined}
                className="flex h-9 w-full items-center justify-between gap-2 rounded-md px-3 text-left text-small text-fg-muted transition-colors hover:bg-muted hover:text-fg aria-[current]:bg-primary-subtle aria-[current]:text-link"
              >
                <span className="truncate">{c.name ?? t.allIcons}</span>
                <span className="text-caption tabular-nums">{c.count.toLocaleString("en-US")}</span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <main id="content" className="min-w-0 flex-1 px-5 pt-10 pb-16 md:px-8">
        <h1 className="text-h1 text-fg">{t.title(ICONS.length)}</h1>
        <p className="mt-3 max-w-180 text-body-lg text-fg-muted">{t.lead}</p>

        <div className="mt-8 flex flex-wrap gap-3">
          <div className="relative min-w-60 flex-1">
            <Input
              ref={searchRef}
              type="search"
              size="lg"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              leadingIcon={<MagnifyingStrokeIcon />}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchLabel}
              className="[&_input]:h-10 [&_input]:pr-11 [&_input::-webkit-search-cancel-button]:hidden"
            />
            <span className="absolute top-1/2 right-2 -translate-y-1/2">
              {query ? (
                <IconButton variant="ghost" size="sm" aria-label={t.clearSearch} onClick={clearSearch} className="size-7">
                  <CancelStrokeIcon aria-hidden="true" />
                </IconButton>
              ) : (
                <Kbd size="sm" aria-hidden="true" className="mr-1 hidden kbd:inline-flex">
                  /
                </Kbd>
              )}
            </span>
          </div>
          <div className="flex h-10 items-center gap-3 rounded-lg border border-line bg-bg px-3">
            <span className="text-small text-fg-muted">{t.size}</span>
            <Slider
              value={[SIZES.indexOf(size)]}
              min={0}
              max={SIZES.length - 1}
              step={1}
              onValueChange={([index]) => setSize(SIZES[index])}
              thumbLabels={[t.size]}
              className="w-24"
            />
            <span className="w-10 text-right text-small font-medium text-fg tabular-nums">{t.sizeValue(size)}</span>
          </div>
          <ColorField value={color} onChange={setColor} />
        </div>

        <div className="mt-4 flex flex-col gap-3 wide:hidden">
          <div className="max-w-sm">{styleToggle}</div>
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 md:-mx-8 md:px-8">
            {[{ name: null as string | null, count: ICONS.length }, ...CATEGORIES].map((c) => (
              <button
                key={c.name ?? "all"}
                type="button"
                onClick={() => setCategory(c.name)}
                aria-pressed={category === c.name}
                className="h-8 shrink-0 rounded-full border border-line px-3 text-small text-fg-muted transition-colors hover:bg-muted hover:text-fg aria-pressed:border-link aria-pressed:bg-primary-subtle aria-pressed:text-link"
              >
                {c.name ?? t.allIcons}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-small text-fg-muted" aria-live="polite">
            {summary}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {(q || category) && (
              <Button variant="ghost" onClick={clearSearch} className="text-link">
                {t.clearFilters}
              </Button>
            )}
            <BundleDialog />
            <DownloadAll />
            <ToggleGroup type="single" value={view} onValueChange={(value) => value && setView(value as View)} aria-label={t.view}>
              <ToggleGroupItem value="grid" aria-label={t.grid}>
                <GridFourStrokeIcon aria-hidden="true" className="size-4 sm:hidden" />
                <span className="max-sm:hidden">{t.grid}</span>
              </ToggleGroupItem>
              <ToggleGroupItem value="list" aria-label={t.list}>
                <ListStrokeIcon aria-hidden="true" className="size-4 sm:hidden" />
                <span className="max-sm:hidden">{t.list}</span>
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
        </div>

        {failed && (
          <div role="alert" className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface p-4">
            <p className="text-small text-fg">{t.failed}</p>
            <Button variant="secondary" onClick={() => fetchStyle(style)}>
              {t.retry}
            </Button>
          </div>
        )}

        {results.length === 0 ? (
          <EmptyState className="mt-6 py-16">
            <EmptyStateIcon>
              <MagnifyingStrokeIcon />
            </EmptyStateIcon>
            <EmptyStateTitle>{q ? t.empty.title(q) : t.empty.titleNoQuery}</EmptyStateTitle>
            <EmptyStateDescription>{t.empty.text}</EmptyStateDescription>
            <div className="mt-1 flex flex-wrap justify-center gap-2">
              <Button onClick={clearSearch}>{t.empty.clear}</Button>
              <Button variant="secondary" asChild>
                <a href={SITE.feedback} target="_blank" rel="noreferrer">
                  {t.empty.request}
                  <span className="sr-only"> {copy.newTab}</span>
                </a>
              </Button>
            </div>
          </EmptyState>
        ) : (
          <div ref={gridRef} onKeyDown={onGridKeyDown} aria-label={t.results} role="region" className="mt-6">
            {chunks.map(
              (chunk) =>
                chunk.icons.length > 0 && (
                  <ul
                    key={chunk.key}
                    className={cn(
                      "[content-visibility:auto]",
                      view === "grid"
                        ? "grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-1 [contain-intrinsic-size:auto_480px]"
                        : "flex flex-col [contain-intrinsic-size:auto_960px]",
                    )}
                  >
                    {chunk.icons.map((icon) => (
                      <li key={icon.slug}>
                        <IconTile
                          icon={icon}
                          view={view}
                          body={bodies?.[icon.slug]}
                          size={size}
                          color={color}
                          selected={selected === icon.slug}
                          onSelect={() => setSelected(selected === icon.slug ? null : icon.slug)}
                        />
                      </li>
                    ))}
                  </ul>
                ),
            )}
          </div>
        )}
      </main>

      {selectedIcon && (
        <IconPanel
          icon={selectedIcon}
          style={style}
          size={size}
          color={color}
          body={bodies?.[selectedIcon.slug]}
          onStyleChange={setStyle}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}

function findVertical(tiles: HTMLElement[], index: number, dir: 1 | -1) {
  const current = tiles[index].getBoundingClientRect();
  let best: number | null = null;
  let bestY = dir > 0 ? Infinity : -Infinity;
  let bestDx = Infinity;
  for (let i = 0; i < tiles.length; i++) {
    const r = tiles[i].getBoundingClientRect();
    if (dir > 0 ? r.top <= current.top + 1 : r.top >= current.top - 1) continue;
    const closerRow = dir > 0 ? r.top < bestY - 1 : r.top > bestY + 1;
    const dx = Math.abs(r.left - current.left);
    if (closerRow || (Math.abs(r.top - bestY) <= 1 && dx < bestDx)) {
      best = i;
      bestY = r.top;
      bestDx = dx;
    }
  }
  return best;
}

function IconTile({
  icon,
  view,
  body,
  size,
  color,
  selected,
  onSelect,
}: {
  icon: IconMeta;
  view: View;
  body?: string;
  size: number;
  color: string;
  selected: boolean;
  onSelect: () => void;
}) {
  const drawing = body ? (
    <IconSvg body={body} size={size} color={selected ? undefined : color} />
  ) : (
    <span className="size-6 animate-pulse rounded-sm bg-muted" />
  );
  if (view === "list") {
    return (
      <button
        type="button"
        data-slug={icon.slug}
        onClick={onSelect}
        aria-pressed={selected}
        className="flex h-14 w-full items-center gap-4 rounded-md border border-transparent px-3 text-left text-fg transition-colors hover:bg-muted aria-pressed:border-link aria-pressed:bg-primary-subtle aria-pressed:text-link"
      >
        <span className="grid size-12 shrink-0 place-items-center">{drawing}</span>
        <span className="min-w-0 flex-1 truncate text-small font-medium">{icon.name}</span>
        <span className="hidden w-40 truncate font-mono text-caption text-fg-muted sm:block">{icon.slug}</span>
        <span className="hidden w-36 truncate text-caption text-fg-muted md:block">{icon.category}</span>
      </button>
    );
  }
  return (
    <button
      type="button"
      data-slug={icon.slug}
      onClick={onSelect}
      aria-pressed={selected}
      title={icon.name}
      className="group flex aspect-square w-full flex-col items-center justify-center gap-2.5 rounded-lg border border-transparent px-1.5 text-fg transition-colors hover:bg-muted aria-pressed:border-link aria-pressed:bg-primary-subtle aria-pressed:text-link"
    >
      <span className="grid size-12 place-items-center">{drawing}</span>
      <span className="w-full truncate text-center text-caption text-fg-muted group-aria-pressed:text-link">{icon.slug}</span>
    </button>
  );
}
