/**
 * The icon data of the native packages. SwiftUI, Compose and WinUI fill plain paths and have no SVG masks, so the
 * cut-outs of the Solid icons are subtracted from the shapes under them here, once, at build time.
 *
 * Every style of an icon becomes one string: its layers from back to front, joined by "|". A layer is SVG path data
 * (absolute M, L, H, V, C and Z only) on the 24 × 24 grid, with optional marks in front of it:
 *   ~  the second tone of a Twotone icon (the icon color at 20%, or secondaryColor)
 *   !  even-odd fill (every other layer uses the nonzero rule)
 */
import fs from "node:fs";
import path from "node:path";
import type Paper from "paper";
import { componentBase, coreName } from "./build-package";

/** Paper.js looks for a browser, or jsdom with a canvas; the path math needs neither, so it gets a bare `self`. */
function loadPaper(): typeof Paper {
  const scope = globalThis as { self?: unknown };
  const before = Object.getOwnPropertyDescriptor(scope, "self");
  Object.defineProperty(scope, "self", { value: { navigator: { userAgent: "Node.js" } }, configurable: true, writable: true });
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require("paper/dist/paper-core");
  } finally {
    if (before) Object.defineProperty(scope, "self", before);
    else delete scope.self;
  }
}
const paper = loadPaper();

const root = path.resolve(__dirname, "..");
export const STYLES = ["stroke", "solid", "twotone"] as const;
export type Style = (typeof STYLES)[number];
export type Layer = { d: string; secondary: boolean; evenOdd: boolean };
export type NativeIcon = {
  name: string;
  slug: string;
  category: string;
  tags: string[];
  /** heart, arrowRight (Swift) */
  camel: string;
  /** Heart, ArrowRight (Kotlin, C#) */
  pascal: string;
  data: Record<Style, string>;
};

type Shape = { d: string; evenOdd: boolean };

const attributes = (tag: string) => Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const shapeOf = (attrs: Record<string, string>): Shape => ({ d: attrs.d, evenOdd: attrs["fill-rule"] === "evenodd" });

function toPaper({ d, evenOdd }: Shape) {
  const item = new paper.CompoundPath(d);
  item.fillRule = evenOdd ? "evenodd" : "nonzero";
  return item;
}

const number = (n: number) => {
  const text = String(Math.round(n * 1000) / 1000);
  return text === "-0" ? "0" : text.replace(/^(-?)0\./, "$1.");
};
const point = (p: paper.Point) => `${number(p.x)} ${number(p.y)}`;

/** Absolute path data, so every platform reads the same few commands. */
function toData(item: paper.PathItem) {
  const paths = item instanceof paper.CompoundPath ? (item.children as paper.Path[]) : [item as paper.Path];
  return paths
    .filter((p) => p.segments.length > 1)
    .map((p) => {
      const curves = p.curves.map((c) =>
        c.isStraight() ? `L${point(c.point2)}` : `C${point(c.point1.add(c.handle1))} ${point(c.point2.add(c.handle2))} ${point(c.point2)}`,
      );
      return `M${point(p.firstSegment.point)}${curves.join("")}Z`;
    })
    .join("");
}

/** Turns one extracted SVG into its layers, with the masks cut out of the shapes they cover. */
export function toLayers(svg: string): Layer[] {
  const cuts = new Map<string, Shape[]>();
  for (const [mask] of svg.matchAll(/<mask[\s\S]*?<\/mask>/g)) {
    cuts.set(
      attributes(mask.slice(0, mask.indexOf(">"))).id,
      [...mask.matchAll(/<path([^>]*)\/>/g)].map((m) => shapeOf(attributes(m[1]))),
    );
  }

  const layers: Layer[] = [];
  const open: Shape[][] = [];
  const body = svg.replace(/<defs>[\s\S]*?<\/defs>/g, "").replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
  for (const [, closing, tag, rest] of body.matchAll(/<(\/?)(\w+)([^>]*?)\/?>/g)) {
    if (tag === "g") {
      if (closing) open.pop();
      else {
        const id = attributes(rest).mask?.match(/^url\(#(.+)\)$/)?.[1];
        const cut = id ? cuts.get(id) : undefined;
        if (!cut) throw new Error(`Unexpected <g${rest}>`);
        open.push(cut);
      }
      continue;
    }
    if (tag !== "path") throw new Error(`Unexpected <${tag}>`);
    const attrs = attributes(rest);
    let shape = shapeOf(attrs);
    const cut = open.flat();
    if (cut.length) {
      let item: paper.PathItem = toPaper(shape);
      for (const c of cut) item = item.subtract(toPaper(c), { insert: false });
      shape = { d: toData(item), evenOdd: item.fillRule === "evenodd" };
    }
    if (shape.d) layers.push({ ...shape, secondary: attrs.opacity === ".2" });
  }
  return layers;
}

export const encode = (layers: Layer[]) => layers.map((l) => `${l.secondary ? "~" : ""}${l.evenOdd ? "!" : ""}${l.d}`).join("|");

export function loadNativeIcons(): NativeIcon[] {
  paper.setup(new paper.Size(24, 24));
  const read = (file: string) => fs.readFileSync(path.join(root, "icons", file), "utf8");
  const manifest: { name: string; slug: string; category: string }[] = JSON.parse(read("manifest.json"));
  const tags: Record<string, string[]> = JSON.parse(read("tags.json"));
  return manifest.map((icon) => ({
    ...icon,
    tags: tags[icon.slug] ?? [],
    camel: coreName(icon.slug),
    pascal: componentBase(icon.slug),
    data: Object.fromEntries(STYLES.map((style) => [style, encode(toLayers(read(`${style}/${icon.slug}.svg`)))])) as Record<Style, string>,
  }));
}
