/**
 * Builds the "Download all" archives from icons/:
 *   public/downloads/lite-icons-v<version>-black.zip   (for the light theme)
 *   public/downloads/lite-icons-v<version>-white.zip   (for the dark theme)
 *   public/downloads/manifest.json                     (file names and sizes, read by the site)
 *
 * Each archive holds lite-icons-v<version>/{svg,png}/{solid,stroke,twotone}/<slug>.{svg,png}
 * (PNG at 512 × 512), plus README.txt and LICENSE.
 *
 * Runs before `build`. The result is cached in .next/cache (kept between Vercel builds), keyed by
 * the icon files and version, so unchanged icons don't re-render.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import sharp from "sharp";
import { zipSync, type Zippable } from "fflate";

const root = path.resolve(__dirname, "..");
const STYLES = ["solid", "stroke", "twotone"] as const;
const COLORS = { black: "#000000", white: "#FFFFFF" } as const;
const PNG_SIZE = 512;

const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")) as { version: string };
const version = pkg.version;
const manifest: { slug: string; name: string; category: string }[] = JSON.parse(
  fs.readFileSync(path.join(root, "icons/manifest.json"), "utf8"),
);
const outDir = path.join(root, "public/downloads");
const cacheDir = path.join(root, ".next/cache/lite-icons-downloads");

// Cache key: version + every icon file.
const hash = crypto.createHash("sha256").update(version);
for (const style of STYLES)
  for (const { slug } of manifest) hash.update(fs.readFileSync(path.join(root, "icons", style, `${slug}.svg`)));
hash.update(fs.readFileSync(path.join(root, "LICENSE")));
const key = hash.digest("hex").slice(0, 16);

const folder = `lite-icons-v${version}`;
const files = Object.fromEntries(
  (Object.keys(COLORS) as (keyof typeof COLORS)[]).map((c) => [c, `${folder}-${c}.zip`]),
) as Record<keyof typeof COLORS, string>;

fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(cacheDir, { recursive: true });

const cached = (Object.values(files) as string[]).every((f) => fs.existsSync(path.join(cacheDir, `${key}-${f}`)));
const started = Date.now();

async function renderAll(hex: string) {
  const jobs = STYLES.flatMap((style) => manifest.map(({ slug }) => ({ style, slug })));
  const out = new Map<string, { svg: Uint8Array; png: Uint8Array }>();
  const concurrency = Math.max(2, os.cpus().length * 2);
  let next = 0;
  await Promise.all(
    Array.from({ length: concurrency }, async () => {
      while (next < jobs.length) {
        const { style, slug } = jobs[next++];
        const svg = fs.readFileSync(path.join(root, "icons", style, `${slug}.svg`), "utf8").replace('fill="currentColor"', `fill="${hex}"`);
        const big = svg.replace('width="24" height="24"', `width="${PNG_SIZE}" height="${PNG_SIZE}"`);
        const png = await sharp(Buffer.from(big)).png({ compressionLevel: 9 }).toBuffer();
        out.set(`${style}/${slug}`, { svg: new TextEncoder().encode(svg), png });
      }
    }),
  );
  return out;
}

async function main() {
  if (!cached) {
    for (const [color, hex] of Object.entries(COLORS) as [keyof typeof COLORS, string][]) {
      const rendered = await renderAll(hex);
      const tree: Zippable = {};
      const add = (p: string, data: Uint8Array, store = false) => {
        const parts = `${folder}/${p}`.split("/");
        let node = tree as Record<string, unknown>;
        for (const part of parts.slice(0, -1)) node = (node[part] ??= {}) as Record<string, unknown>;
        node[parts.at(-1)!] = store ? [data, { level: 0 }] : data;
      };
      for (const style of STYLES)
        for (const { slug } of manifest) {
          const r = rendered.get(`${style}/${slug}`)!;
          add(`svg/${style}/${slug}.svg`, r.svg);
          add(`png/${style}/${slug}.png`, r.png, true); // PNG is already compressed
        }
      add(
        "README.txt",
        new TextEncoder().encode(
          [
            `Lite Icons v${version} — ${color} (${hex})`,
            "",
            `${manifest.length} icons in three styles: Solid, Stroke and Twotone.`,
            "  svg/<style>/<icon>.svg  24 × 24 SVG",
            `  png/<style>/<icon>.png  ${PNG_SIZE} × ${PNG_SIZE} PNG`,
            "",
            "Browse, search and customize the icons at https://liteicons.vercel.app",
            "License: Lite Icons License (see LICENSE). Free for personal and commercial use, with credit.",
            "Credit: Icons by Lite Icons (Rahman HP), https://liteicons.vercel.app",
            "",
          ].join("\n"),
        ),
      );
      add("LICENSE", fs.readFileSync(path.join(root, "LICENSE")));
      fs.writeFileSync(path.join(cacheDir, `${key}-${files[color]}`), zipSync(tree, { level: 9 }));
    }
  }

  for (const f of fs.readdirSync(outDir)) fs.rmSync(path.join(outDir, f));
  const info: Record<string, { file: string; bytes: number }> = {};
  for (const [color, file] of Object.entries(files)) {
    fs.copyFileSync(path.join(cacheDir, `${key}-${file}`), path.join(outDir, file));
    info[color] = { file: `/downloads/${file}`, bytes: fs.statSync(path.join(outDir, file)).size };
  }
  fs.writeFileSync(path.join(outDir, "manifest.json"), JSON.stringify({ version, icons: manifest.length, ...info }, null, 2));
  console.log(
    `downloads: ${Object.values(info).map((i) => `${i.file} ${(i.bytes / 1e6).toFixed(1)} MB`).join(", ")}` +
      ` (${cached ? "cached" : `${((Date.now() - started) / 1000).toFixed(0)}s`})`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
