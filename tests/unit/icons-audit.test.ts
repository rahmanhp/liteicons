import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import manifest from "../../icons/manifest.json";

/**
 * Geometry audit for the icon source. The extractor writes absolute path commands only
 * (M, L, H, V, C, Z), so the control points bound each shape.
 */
const root = path.resolve(__dirname, "../../icons");
const STYLES = ["solid", "stroke", "twotone"] as const;
/** Minimum space between the artwork and the 24px frame. */
const MIN_PADDING = 1.5;
/** Largest allowed size difference between the styles of one icon. */
const MAX_STYLE_DRIFT = 1;

type Box = { x0: number; y0: number; x1: number; y1: number };

function pathBox(d: string, box: Box) {
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? [];
  let cmd = "";
  let x = 0;
  let y = 0;
  const add = (px: number, py: number) => {
    box.x0 = Math.min(box.x0, px);
    box.y0 = Math.min(box.y0, py);
    box.x1 = Math.max(box.x1, px);
    box.y1 = Math.max(box.y1, py);
  };
  for (let i = 0; i < tokens.length; ) {
    if (/[A-Za-z]/.test(tokens[i])) cmd = tokens[i++];
    if (!"MLHVCZ".includes(cmd)) throw new Error(`Unsupported path command "${cmd}"`);
    if (cmd === "Z") continue;
    const n = (k: number) => Number(tokens[i + k]);
    if (cmd === "H") {
      x = n(0);
      i += 1;
    } else if (cmd === "V") {
      y = n(0);
      i += 1;
    } else if (cmd === "C") {
      add(n(0), n(1));
      add(n(2), n(3));
      x = n(4);
      y = n(5);
      i += 6;
    } else {
      x = n(0);
      y = n(1);
      i += 2;
    }
    add(x, y);
  }
}

function iconBox(svg: string): Box {
  const box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  // Only drawn paths count; mask rectangles cover the whole frame by design.
  const visible = svg.replace(/<mask[\s\S]*?<\/mask>/g, "");
  for (const [, d] of visible.matchAll(/<path d="([^"]+)"/g)) pathBox(d, box);
  return box;
}

const boxes = new Map<string, Record<(typeof STYLES)[number], Box>>();
for (const { slug } of manifest) {
  const entry = {} as Record<(typeof STYLES)[number], Box>;
  for (const style of STYLES) entry[style] = iconBox(fs.readFileSync(path.join(root, style, `${slug}.svg`), "utf8"));
  boxes.set(slug, entry);
}

describe("icon geometry audit", () => {
  it(`keeps every icon inside the 24px frame with at least ${MIN_PADDING}px padding`, () => {
    const out: string[] = [];
    for (const [slug, styles] of boxes)
      for (const style of STYLES) {
        const b = styles[style];
        const pad = Math.min(b.x0, b.y0, 24 - b.x1, 24 - b.y1);
        if (pad < MIN_PADDING - 0.01) out.push(`${style}/${slug} (padding ${pad.toFixed(2)}px)`);
      }
    expect(out).toEqual([]);
  });

  it(`keeps Solid, Stroke and Twotone within ${MAX_STYLE_DRIFT}px of each other`, () => {
    const out: string[] = [];
    for (const [slug, s] of boxes) {
      for (const key of ["x0", "y0", "x1", "y1"] as const) {
        const values = STYLES.map((style) => s[style][key]);
        const drift = Math.max(...values) - Math.min(...values);
        if (drift > MAX_STYLE_DRIFT + 0.01) out.push(`${slug} ${key} drifts ${drift.toFixed(2)}px`);
      }
    }
    expect(out).toEqual([]);
  });
});
