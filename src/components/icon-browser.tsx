"use client";

import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import {
  CATEGORIES,
  ICONS,
  ICON_BY_SLUG,
  STYLES,
  STYLE_LABEL,
  loadStyle,
  type IconMeta,
  type IconStyle,
  type StyleData,
} from "@/lib/icons";
import Link from "next/link";
import { createIconSearch } from "@/lib/search";
import { normalizeQuery } from "@/lib/stats-events";
import { track } from "@/lib/track";
import { Glyph } from "./glyph";
import { IconSvg } from "./icon-svg";
import { IconDetail } from "./icon-detail";
import { Segmented } from "./segmented";
import { Toast, useToast } from "./toast";

const SIZES = [16, 20, 24, 32, 40, 48];
const DEFAULT = { style: "stroke" as IconStyle, size: 24 };

const searchIcons = createIconSearch(ICONS);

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
    category: category && CATEGORIES.some((c) => c.name === category) ? category : null,
    selected: icon && ICON_BY_SLUG.has(icon) ? icon : null,
    color: color && /^#[0-9a-f]{6}$/i.test(color) ? color : "",
  };
}

export function IconBrowser() {
  const [query, setQuery] = useState("");
  const [style, setStyle] = useState<IconStyle>(DEFAULT.style);
  const [size, setSize] = useState(DEFAULT.size);
  const [color, setColor] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [data, setData] = useState<Partial<Record<IconStyle, StyleData>>>({});
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const toast = useToast();
  const deferredQuery = useDeferredValue(query);

  // Restore state from the URL once on mount. The page is static, so the URL can only be read after hydration
  // (reading it during render would mismatch the server HTML); this one-time sync is intended.
  useEffect(() => {
    const s = readUrl();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from the URL after hydration
    setQuery(s.query);
    setStyle(s.style);
    setSize(s.size);
    setCategory(s.category);
    setSelected(s.selected);
    setColor(s.color);
    setReady(true);
  }, []);

  // Keep the URL shareable.
  useEffect(() => {
    if (!ready) return;
    const p = new URLSearchParams();
    if (query) p.set("q", query);
    if (style !== DEFAULT.style) p.set("style", style);
    if (size !== DEFAULT.size) p.set("size", String(size));
    if (color) p.set("color", color);
    if (category) p.set("category", category);
    if (selected) p.set("icon", selected);
    const qs = p.toString();
    const next = `${window.location.pathname}${qs ? `?${qs}` : ""}`;
    // Only touch history when the query really changes: every replaceState also schedules a Next.js router update,
    // which rewrites the URL from its own state and would drop a hash set meanwhile (e.g. #icons from "Explore icons").
    if (next === window.location.pathname + window.location.search) return;
    window.history.replaceState(null, "", next + window.location.hash);
  }, [ready, query, style, size, color, category, selected]);

  const fetchStyle = useCallback((s: IconStyle) => {
    loadStyle(s)
      .then((d) => {
        setError(null);
        setData((prev) => ({ ...prev, [s]: d }));
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(() => {
    if (ready) fetchStyle(style);
  }, [ready, style, fetchStyle]);

  const bodies = data[style];

  const results: IconMeta[] = useMemo(() => {
    const q = deferredQuery.trim();
    const base = q ? searchIcons(q) : ICONS;
    return category ? base.filter((i) => i.category === category) : base;
  }, [deferredQuery, category]);

  // Count searches that find nothing (ideas for new icons): once per query, after typing pauses.
  const missed = useRef(new Set<string>());
  useEffect(() => {
    const q = normalizeQuery(deferredQuery);
    if (results.length > 0 || category || q.length < 2 || missed.current.has(q)) return;
    const t = setTimeout(() => {
      missed.current.add(q);
      track({ e: "search_miss", q });
    }, 1500);
    return () => clearTimeout(t);
  }, [deferredQuery, results.length, category]);

  const grouped = !deferredQuery.trim() && !category;
  const sections = useMemo(() => {
    if (!grouped) return [{ name: null as string | null, icons: results }];
    return CATEGORIES.map((c) => ({ name: c.name, icons: results.filter((i) => i.category === c.name) }));
  }, [grouped, results]);

  const selectedIcon = selected ? (ICON_BY_SLUG.get(selected) ?? null) : null;

  // Global shortcuts: "/" or ⌘K focuses search, Escape closes the detail panel.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && e.target.closest("input, textarea, select");
      if ((e.key === "/" && !typing) || (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey))) {
        e.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
      } else if (e.key === "Escape" && !typing && selected) {
        const slug = selected;
        setSelected(null);
        requestAnimationFrame(() =>
          gridRef.current?.querySelector<HTMLElement>(`[data-slug="${slug}"]`)?.focus(),
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  // Arrow keys move between tiles; the open panel follows the focused tile.
  const onGridKeyDown = (e: React.KeyboardEvent) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(e.key)) return;
    const tiles = Array.from(gridRef.current?.querySelectorAll<HTMLElement>("[data-slug]") ?? []);
    const index = tiles.indexOf(document.activeElement as HTMLElement);
    if (index < 0) return;
    e.preventDefault();
    let next = index;
    if (e.key === "ArrowLeft") next = index - 1;
    if (e.key === "ArrowRight") next = index + 1;
    if (e.key === "ArrowUp") next = findVertical(tiles, index, -1) ?? index;
    if (e.key === "ArrowDown") next = findVertical(tiles, index, 1) ?? index;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = tiles.length - 1;
    const target = tiles[Math.min(tiles.length - 1, Math.max(0, next))];
    target.focus();
    target.scrollIntoView({ block: "nearest" });
    if (selected) setSelected(target.dataset.slug!);
  };

  const clearFilters = () => {
    setQuery("");
    setCategory(null);
    searchRef.current?.focus();
  };

  return (
    <div className="flex flex-1 flex-col">

      <section className="border-b border-line">
        <div className="mx-auto max-w-[1440px] px-4 pb-8 pt-10 sm:px-6 sm:pb-10 sm:pt-14">
          <h1 className="max-w-[18ch] text-[32px] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[44px]">
            {ICONS.length.toLocaleString("en-US")} icons, three styles, one 24px grid.
          </h1>
          <p className="mt-4 max-w-[56ch] text-[15px] leading-relaxed text-fg-muted sm:text-base">
            Solid, Stroke and Twotone, drawn to the same keylines. Search, set the size and color, then copy
            as SVG or React, or download a PNG.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              href="/docs"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-fg px-4 text-[14px] font-medium text-inverse transition-opacity hover:opacity-90"
            >
              Get started
              <Glyph name="arrow-right" size={16} />
            </Link>
            <a
              href="#icons"
              className="inline-flex h-10 items-center rounded-lg border border-line px-4 text-[14px] font-medium transition-colors hover:border-line-strong hover:bg-surface"
            >
              Explore icons
            </a>
          </div>
        </div>
      </section>

      {/* Toolbar */}
      <div id="icons" className="z-20 scroll-mt-14 border-b border-line bg-bg/90 sm:sticky sm:top-14 backdrop-blur supports-[backdrop-filter]:bg-bg/75">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-2 px-4 py-3 sm:px-6">
          <label className="relative flex h-10 min-w-0 flex-1 basis-[240px] items-center">
            <span className="sr-only">Search icons</span>
            <Glyph name="magnifying" size={18} className="pointer-events-none absolute left-3 text-fg-subtle" />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${ICONS.length.toLocaleString("en-US")} icons`}
              className="h-full w-full rounded-lg border border-line bg-surface pl-10 pr-16 text-[14px] outline-none transition-colors placeholder:text-fg-subtle hover:border-line-strong focus:border-fg focus:bg-bg [&::-webkit-search-cancel-button]:hidden"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  searchRef.current?.focus();
                }}
                aria-label="Clear search"
                className="absolute right-2 grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg"
              >
                <Glyph name="cancel" size={16} />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-3 hidden rounded border border-line px-1.5 font-sans text-[11px] text-fg-subtle sm:block">
                /
              </kbd>
            )}
          </label>

          <Segmented
            label="Style"
            value={style}
            options={STYLES.map((s) => ({ value: s, label: STYLE_LABEL[s] }))}
            onChange={setStyle}
          />

          <SizeControl value={size} onChange={setSize} />
          <ColorControl value={color} onChange={setColor} />
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-[1440px] flex-1 gap-6 px-4 sm:px-6">
        {/* Categories */}
        <nav aria-label="Categories" className="sticky top-[129px] hidden h-[calc(100dvh-129px)] w-52 shrink-0 overflow-y-auto py-6 pr-2 scrollbar-thin lg:block">
          <CategoryButton active={!category} onClick={() => setCategory(null)} label="All icons" count={ICONS.length} />
          <div className="my-2 h-px bg-line" />
          {CATEGORIES.map((c) => (
            <CategoryButton
              key={c.name}
              active={category === c.name}
              onClick={() => setCategory(category === c.name ? null : c.name)}
              label={c.name}
              count={c.count}
            />
          ))}
        </nav>

        <main className="min-w-0 flex-1 py-6">
          {/* Mobile categories */}
          <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-thin lg:hidden">
            {[{ name: null as string | null, count: ICONS.length }, ...CATEGORIES].map((c) => (
              <button
                key={c.name ?? "all"}
                type="button"
                onClick={() => setCategory(c.name)}
                aria-pressed={category === c.name}
                className="h-8 shrink-0 rounded-full border border-line px-3 text-[13px] text-fg-muted transition-colors hover:border-line-strong aria-pressed:border-fg aria-pressed:bg-fg aria-pressed:text-inverse"
              >
                {c.name ?? "All"}
              </button>
            ))}
          </div>

          <div className="mb-4 flex items-baseline justify-between gap-4 text-[13px] text-fg-muted" aria-live="polite">
            <p>
              {results.length.toLocaleString("en-US")} {results.length === 1 ? "icon" : "icons"}
              {category && <> in <span className="text-fg">{category}</span></>}
              {deferredQuery.trim() && <> for “<span className="text-fg">{deferredQuery.trim()}</span>”</>}
            </p>
            {(category || deferredQuery.trim()) && (
              <button type="button" onClick={clearFilters} className="font-medium text-fg underline-offset-4 hover:underline">
                Clear filters
              </button>
            )}
          </div>

          {error && (
            <div role="alert" className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-line bg-surface p-4 text-[14px]">
              <span>Icons didn’t load. Check your connection and try again.</span>
              <button type="button" onClick={() => {
                  setError(null);
                  fetchStyle(style);
                }} className="h-9 rounded-lg bg-fg px-3 font-medium text-inverse">
                Retry
              </button>
            </div>
          )}

          {results.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-line-strong px-6 py-20 text-center">
              <Glyph name="magnifying" size={28} className="text-fg-subtle" />
              <p className="mt-4 text-[16px] font-medium">No icons match “{deferredQuery.trim()}”</p>
              <p className="mt-1 max-w-[40ch] text-[14px] text-fg-muted">
                Try a shorter word or a synonym{category ? `, or search all categories instead of ${category}` : ""}.
              </p>
              <button type="button" onClick={clearFilters} className="mt-6 h-9 rounded-lg bg-fg px-4 text-[14px] font-medium text-inverse">
                Clear search
              </button>
            </div>
          ) : (
            <div ref={gridRef} onKeyDown={onGridKeyDown}>
              {sections.map(
                (section) =>
                  section.icons.length > 0 && (
                    <section key={section.name ?? "results"} className="mb-10 [content-visibility:auto] [contain-intrinsic-size:auto_600px]">
                      {section.name && (
                        <h2 className="mb-3 flex items-baseline gap-2 text-[14px] font-semibold">
                          {section.name}
                          <span className="font-normal text-fg-subtle">{section.icons.length}</span>
                        </h2>
                      )}
                      <ul className="grid grid-cols-[repeat(auto-fill,minmax(92px,1fr))] gap-1">
                        {section.icons.map((icon) => (
                          <li key={icon.slug}>
                            <IconTile
                              icon={icon}
                              body={bodies?.[icon.slug]}
                              size={size}
                              color={color}
                              selected={selected === icon.slug}
                              onSelect={() => setSelected(selected === icon.slug ? null : icon.slug)}
                            />
                          </li>
                        ))}
                      </ul>
                    </section>
                  ),
              )}
            </div>
          )}
        </main>

        {selectedIcon && (
          <IconDetail
            icon={selectedIcon}
            style={style}
            size={size}
            color={color}
            data={data}
            onStyleChange={setStyle}
            onSelect={setSelected}
            onClose={() => setSelected(null)}
            onToast={toast.show}
          />
        )}
      </div>


      <Toast message={toast.message} />
    </div>
  );
}

function findVertical(tiles: HTMLElement[], index: number, dir: 1 | -1) {
  const cur = tiles[index];
  const x = cur.getBoundingClientRect().left;
  const y = cur.getBoundingClientRect().top;
  let best: number | null = null;
  let bestY = dir > 0 ? Infinity : -Infinity;
  let bestDx = Infinity;
  for (let i = 0; i < tiles.length; i++) {
    const r = tiles[i].getBoundingClientRect();
    if (dir > 0 ? r.top <= y + 1 : r.top >= y - 1) continue;
    const closerRow = dir > 0 ? r.top < bestY - 1 : r.top > bestY + 1;
    const sameRow = Math.abs(r.top - bestY) <= 1;
    const dx = Math.abs(r.left - x);
    if (closerRow || (sameRow && dx < bestDx)) {
      best = i;
      bestY = r.top;
      bestDx = dx;
    }
  }
  return best;
}

function IconTile({
  icon,
  body,
  size,
  color,
  selected,
  onSelect,
}: {
  icon: IconMeta;
  body?: string;
  size: number;
  color: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      data-slug={icon.slug}
      onClick={onSelect}
      aria-pressed={selected}
      title={icon.name}
      className="group relative flex aspect-square w-full flex-col items-center justify-center gap-3 rounded-xl border border-transparent px-2 outline-none transition-[background-color,border-color,color] duration-150 hover:border-line hover:bg-surface focus-visible:ring-2 focus-visible:ring-fg aria-pressed:border-fg aria-pressed:bg-fg aria-pressed:text-inverse"
    >
      <span className="grid size-12 place-items-center">
        {body ? (
          <IconSvg body={body} size={size} color={selected ? undefined : color} />
        ) : (
          <span className="size-6 animate-pulse rounded-md bg-muted" />
        )}
      </span>
      <span className="w-full truncate text-center text-[11px] leading-none text-fg-subtle transition-colors group-hover:text-fg-muted group-aria-pressed:text-inverse/70">
        {icon.name}
      </span>
    </button>
  );
}

function CategoryButton({ active, onClick, label, count }: { active: boolean; onClick: () => void; label: string; count: number }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "true" : undefined}
      className="flex h-8 w-full items-center justify-between rounded-md px-2.5 text-left text-[13px] text-fg-muted transition-colors hover:bg-muted hover:text-fg aria-[current]:bg-muted aria-[current]:font-medium aria-[current]:text-fg"
    >
      <span className="truncate">{label}</span>
      <span className="text-[12px] tabular-nums text-fg-subtle">{count}</span>
    </button>
  );
}

function SizeControl({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const index = SIZES.indexOf(value);
  return (
    <label className="flex h-10 shrink-0 items-center gap-3 rounded-lg border border-line bg-surface px-3">
      <span className="text-[13px] text-fg-muted">Size</span>
      <input
        type="range"
        min={0}
        max={SIZES.length - 1}
        step={1}
        value={index}
        onChange={(e) => onChange(SIZES[Number(e.target.value)])}
        aria-valuetext={`${value} pixels`}
        className="w-20 accent-[var(--fg)] sm:w-24"
      />
      <span className="w-9 text-right text-[13px] font-medium tabular-nums">{value}px</span>
    </label>
  );
}

function ColorControl({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex h-10 shrink-0 items-center gap-1 rounded-lg border border-line bg-surface pl-1.5 pr-1">
      <label className="flex h-full cursor-pointer items-center gap-2 pr-1.5">
        <span
          className="relative size-6 overflow-hidden rounded-md border border-line-strong"
          style={{ background: value || "var(--fg)" }}
        >
          <input
            type="color"
            value={value || "#0a0a0a"}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
            aria-label="Icon color"
          />
        </span>
        <span className="font-mono text-[12px] uppercase text-fg-muted">{value || "Auto"}</span>
      </label>
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Reset color"
          className="grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg"
        >
          <Glyph name="cancel" size={14} />
        </button>
      )}
    </div>
  );
}
