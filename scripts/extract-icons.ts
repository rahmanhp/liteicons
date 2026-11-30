/**
 * Extracts every icon from a Figma SVG export of the "RHP Icons" page
 * (All Categories frame) into normalized 24×24 SVG files.
 *
 * Usage: npx tsx scripts/extract-icons.ts <export.svg> <offsets.txt>
 *
 * - export.svg: SVG export of the "All Categories" node. Figma caps the
 *   export at 4096px, so coordinates are scaled; SCALE undoes that.
 * - offsets.txt: one line per component set (document order) giving each
 *   variant's top-left in All Categories space, either as a grid
 *   ("G x y pitchX pitchY cols count") or a list ("L x,y x,y ...").
 *
 * Output: icons/<style>/<slug>.svg and icons/manifest.json
 */
import fs from "node:fs";
import path from "node:path";
import svgpath from "svgpath";

const [, , svgFile, offsetsFile] = process.argv;
if (!svgFile || !offsetsFile) {
  console.error("Usage: tsx scripts/extract-icons.ts <export.svg> <offsets.txt>");
  process.exit(1);
}

const SOURCE_WIDTH = 14080;
const svg = fs.readFileSync(svgFile, "utf8");
const exportWidth = Number(/viewBox="0 0 ([\d.]+)/.exec(svg)?.[1]);
const SCALE = exportWidth / SOURCE_WIDTH;

type Point = [number, number];
const setOffsets: Point[][] = fs
  .readFileSync(offsetsFile, "utf8")
  .trim()
  .split("\n")
  .map((line) => {
    const [kind, ...rest] = line.trim().split(/\s+/);
    if (kind === "L") return rest.map((p) => p.split(",").map(Number) as Point);
    const [x, y, px, py, cols, count] = rest.map(Number);
    return Array.from({ length: count }, (_, i) => [
      x + (i % cols) * px,
      y + Math.floor(i / cols) * py,
    ] as Point);
  });

const STYLES = ["solid", "stroke", "twotone"] as const;
type Style = (typeof STYLES)[number];

const PRIMARY = "#0E0E0E";
const SECONDARY = "#D1D1D1";

const tagRe = /<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>/g;
const attr = (s: string, name: string) =>
  new RegExp(`\\s${name}="([^"]*)"`).exec(s)?.[1];
const decode = (s: string) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
const clean = (id: string) => decode(id).replace(/_\d+$/, "").replace(/\s+/g, " ").trim();

type Frame = { tag: string; id?: string };
const stack: Frame[] = [];
let setIndex = -1;
let variantIndex = 0;
let current:
  | { name: string; category: string; style: Style; offset: Point; paths: { d: string; extra: string; knockout: boolean }[] }
  | null = null;
let inDefs = 0;

type Icon = { name: string; slug: string; category: string; svg: Partial<Record<Style, string>> };
const icons = new Map<string, Icon>();
const unknownColors = new Map<string, number>();
const outOfBounds: string[] = [];

/**
 * White shapes in the source are cut-outs painted over dark shapes. Turn
 * each run of white shapes into a mask over everything painted before it,
 * so icons stay correct on any background and in any color.
 */
function compose(paths: { d: string; extra: string; knockout: boolean }[], id: string) {
  let body = "";
  let defs = "";
  let n = 0;
  for (let i = 0; i < paths.length; ) {
    if (!paths[i].knockout) {
      body += `<path d="${paths[i].d}"${paths[i].extra}/>`;
      i++;
      continue;
    }
    let holes = "";
    while (i < paths.length && paths[i].knockout) holes += `<path d="${paths[i++].d}" fill="#000"/>`;
    if (!body) continue;
    const maskId = `${id}-${n++}`;
    defs += `<mask id="${maskId}" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff"/>${holes}</mask>`;
    body = `<g mask="url(#${maskId})">${body}</g>`;
  }
  return defs ? `<defs>${defs}</defs>${body}` : body;
}

const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

for (const m of svg.matchAll(tagRe)) {
  const [, closing, tag, attrs, selfClosing] = m;
  if (tag === "defs" || tag === "clipPath") {
    if (closing) inDefs--;
    else if (!selfClosing) inDefs++;
    continue;
  }
  if (inDefs) continue;

  if (tag === "g") {
    if (closing) {
      const frame = stack.pop();
      if (frame?.id?.startsWith("Name=") && current) {
        const { name, category, style, paths } = current;
        const slug = slugify(name);
        const key = `${slugify(category)}/${slug}`;
        const icon = icons.get(key) ?? { name, slug, category, svg: {} };
        if (icon.svg[style]) throw new Error(`Duplicate ${style} for ${key}`);
        icon.svg[style] = compose(paths, `${slugify(category)}-${slugify(name)}-${style}`);
        icons.set(key, icon);
        current = null;
      }
      continue;
    }
    const id = attr(attrs, "id");
    const frame: Frame = { tag, id };
    if (id && /^(Solid|Stroke|Twotone)$/.test(clean(id))) {
      setIndex++;
      variantIndex = 0;
    }
    if (id?.startsWith("Name=")) {
      const setFrame = [...stack].reverse().find((f) => f.id && /^(Solid|Stroke|Twotone)$/.test(clean(f.id)));
      const catIdx = stack.findIndex((f) => f.id && clean(f.id) === "All Categories");
      const category = clean(stack[catIdx + 1]?.id ?? "Uncategorized");
      const offsets = setOffsets[setIndex];
      const offset = offsets?.[variantIndex++];
      if (!setFrame || !offset) throw new Error(`No set/offset for ${id} (set ${setIndex})`);
      current = {
        name: clean(id.slice(5)),
        category,
        style: clean(setFrame.id!).toLowerCase() as Style,
        offset,
        paths: [],
      };
    }
    if (!selfClosing) stack.push(frame);
    continue;
  }

  if (tag === "path" && current && !closing) {
    const d = attr(attrs, "d");
    if (!d) continue;
    const fill = (attr(attrs, "fill") ?? PRIMARY).toUpperCase();
    const fillRule = attr(attrs, "fill-rule");
    const local = svgpath(d)
      .scale(1 / SCALE)
      .translate(-current.offset[0], -current.offset[1])
      .round(2)
      .toString();
    const nums = local.match(/-?\d*\.?\d+/g)?.map(Number) ?? [];
    if (nums.some((n) => n < -1 || n > 25)) outOfBounds.push(`${current.category}/${current.name}/${current.style}`);
    let extra = "";
    const knockout = fill === "WHITE" || fill === "#FFFFFF";
    if (fill === SECONDARY) extra = ' opacity=".2"';
    else if (fill !== PRIMARY && !knockout) unknownColors.set(fill, (unknownColors.get(fill) ?? 0) + 1);
    if (fillRule) extra += ` fill-rule="${fillRule}" clip-rule="${fillRule}"`;
    current.paths.push({ d: local, extra, knockout });
  }
}

// Icons left out of the library on purpose (broken in the Figma source).
const EXCLUDED = new Set(["chat-circles"]);

const list = [...icons.values()].filter((icon) => !EXCLUDED.has(icon.slug)).sort(
  (a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name),
);

// Slugs must be globally unique for URLs and file names.
const seen = new Map<string, number>();
for (const icon of list) {
  const n = seen.get(icon.slug) ?? 0;
  seen.set(icon.slug, n + 1);
  if (n) icon.slug = `${icon.slug}-${slugify(icon.category)}`;
}

const root = path.resolve(__dirname, "..");
for (const style of STYLES) {
  const dir = path.join(root, "icons", style);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  for (const icon of list) {
    const body = icon.svg[style];
    if (!body) continue;
    fs.writeFileSync(
      path.join(dir, `${icon.slug}.svg`),
      `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">${body}</svg>\n`,
    );
  }
}

const manifest = list.map(({ name, slug, category }) => ({ name, slug, category }));
fs.writeFileSync(path.join(root, "icons/manifest.json"), JSON.stringify(manifest, null, 1) + "\n");

const missing = list.filter((i) => STYLES.some((s) => !i.svg[s]));
console.log(`scale ${SCALE.toFixed(6)} · ${setIndex + 1} sets · ${list.length} icons`);
console.log(`categories: ${new Set(list.map((i) => i.category)).size}`);
if (missing.length) console.log("missing styles:", missing.map((i) => i.name));
if (unknownColors.size) console.log("unexpected fills:", Object.fromEntries(unknownColors));
if (outOfBounds.length) console.log(`out of bounds (${outOfBounds.length}):`, outOfBounds.slice(0, 20));
