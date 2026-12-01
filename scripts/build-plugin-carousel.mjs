// Figma Community carousel (7 slides, 1920×1080) → figma-plugin/assets/carousel.
// Run: node scripts/build-plugin-carousel.mjs . figma-plugin/assets/carousel  (needs a Playwright Chromium; slide 1 is cover.png)
// Renders the Figma Community carousel slides (1920×1080) for the Lite Icons plugin.
import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const ROOT = process.argv[2];
const OUT = process.argv[3];
const read = (p) => fs.readFileSync(path.join(ROOT, p));
const DATA = Object.fromEntries(["stroke", "solid", "twotone"].map((s) => [s, JSON.parse(read(`public/data/${s}.json`))]));
const ICONS = JSON.parse(read("public/data/icons.json"));
const font = (w) => read(`node_modules/@fontsource/inter/files/inter-latin-${w}-normal.woff`).toString("base64");

let uid = 0;
/** One icon as inline SVG, with unique mask ids. */
function icon(slug, style, size, color = "#0a0a0a") {
  const body = DATA[style][slug];
  if (!body) throw new Error(`missing ${style}/${slug}`);
  const p = `i${uid++}-`;
  const b = body.replace(/id="([^"]+)"/g, `id="${p}$1"`).replace(/url\(#/g, `url(#${p}`);
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${color}">${b}</svg>`;
}
const LOGO = '<svg width="56" height="56" viewBox="0 0 24 24"><rect width="24" height="24" rx="6" fill="#0a0a0a"/><path d="M8 6.5v11h8" fill="none" stroke="#fff" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const CSS = `
@font-face{font-family:Inter;font-weight:400;src:url(data:font/woff;base64,${font(400)}) format("woff")}
@font-face{font-family:Inter;font-weight:700;src:url(data:font/woff;base64,${font(700)}) format("woff")}
*{box-sizing:border-box;margin:0}
body{width:1920px;height:1080px;background:#fff;color:#0a0a0a;font-family:Inter,sans-serif;overflow:hidden}
.slide{position:relative;width:1920px;height:1080px;display:flex;align-items:center;padding:0 140px;gap:96px}
.copy{flex:0 0 640px}
.brand{display:flex;align-items:center;gap:16px;font-size:28px;font-weight:700;letter-spacing:-.5px;margin-bottom:56px}
h1{font-size:88px;line-height:1.02;font-weight:700;letter-spacing:-3.5px}
p.sub{margin-top:28px;font-size:36px;line-height:1.35;color:#616161}
.visual{flex:1;display:flex;justify-content:center;align-items:center}
.panel{width:576px;border-radius:20px;overflow:hidden;box-shadow:0 2px 6px rgba(0,0,0,.06),0 24px 64px rgba(0,0,0,.14);border:1px solid #e8e8e8;background:#fff}
.panel .head{display:flex;align-items:center;gap:12px;height:64px;padding:0 22px;border-bottom:1px solid #e8e8e8;font-size:20px;font-weight:700}
.panel img{display:block;width:576px}
.tile{display:grid;place-items:center;border:2px solid #e8e8e8;background:#fafafa;border-radius:22px}
.label{font-size:24px;color:#616161;font-weight:400}
.check{display:flex;align-items:center;gap:20px;font-size:34px;line-height:1.3;margin-top:26px}
.check i{flex:0 0 44px;height:44px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:24px;font-weight:700}
`;
const page = (inner) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${inner}</body></html>`;
const brand = `<div class="brand">${LOGO.replace(/56/g, "44")}Lite Icons</div>`;
const copy = (h, sub) => `<div class="copy">${brand}<h1>${h}</h1><p class="sub">${sub}</p></div>`;
const panel = (png) => `<div class="panel"><div class="head">${LOGO.replace(/56/g, "28")}Lite Icons</div><img src="data:image/png;base64,${png}"></div>`;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();

  // Real plugin panel screenshots (data served from the repo instead of the live site).
  async function shoot(setup) {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 560 }, deviceScaleFactor: 2 });
    await ctx.route("https://liteicons.vercel.app/**", (r) => {
      const f = path.join(ROOT, "public", new URL(r.request().url()).pathname);
      return r.fulfill({ status: 200, contentType: "application/json", body: fs.readFileSync(f) });
    });
    const p = await ctx.newPage();
    await p.addInitScript(() => (window.parent.postMessage = () => {}));
    await p.goto("file://" + path.join(ROOT, "figma-plugin/ui.html"));
    await p.waitForSelector("#grid button");
    await p.addStyleTag({ content: `@font-face{font-family:Inter;font-weight:400;src:url(data:font/woff;base64,${font(400)})}html,body{font-family:Inter!important}input,select,button,b{font-family:Inter!important}` });
    if (setup) await setup(p);
    await p.waitForTimeout(300);
    await p.evaluate(() => document.activeElement && document.activeElement.blur());
    const png = (await p.screenshot()).toString("base64");
    await ctx.close();
    return png;
  }
  const panelSearch = await shoot(async (p) => p.fill("#q", "arrow"));
  const panelColor = await shoot(async (p) => {
    await p.click('button[data-style="solid"]');
    await p.waitForTimeout(200);
    await p.evaluate(() => {
      const c = document.getElementById("color");
      c.value = "#2563eb";
      c.dispatchEvent(new Event("input", { bubbles: true }));
      c.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await p.selectOption("#size", "32");
  });
  const panelAll = await shoot();

  const slides = [];

  // 2. Search
  slides.push(page(`<div class="slide">${copy("Find any icon in seconds", "Search 1,253 icons by name or keyword, right inside Figma and FigJam.")}<div class="visual">${panel(panelSearch)}</div></div>`));

  // 3. Three styles
  const trio = ["heart", "house", "bell", "star", "camera"];
  const rows = ["stroke", "solid", "twotone"]
    .map((s) => `<div style="display:flex;align-items:center;gap:24px"><div class="label" style="width:120px">${s[0].toUpperCase() + s.slice(1)}</div>${trio.map((slug) => `<div class="tile" style="width:120px;height:120px">${icon(slug, s, 60)}</div>`).join("")}</div>`)
    .join("");
  slides.push(page(`<div class="slide">${copy("Three styles, one shape", "Every icon comes in Stroke, Solid and Twotone, drawn on the same 24px grid.")}<div class="visual"><div style="display:flex;flex-direction:column;gap:28px">${rows}</div></div></div>`));

  // 4. Size and color
  const swatches = [["#0a0a0a", 16], ["#2563eb", 20], ["#e11d48", 24], ["#16a34a", 32], ["#f59e0b", 48]];
  const sizes = swatches
    .map(([c, s]) => `<div style="display:flex;align-items:center;gap:24px"><div style="width:110px;display:grid;place-items:center">${icon("heart", s >= 32 ? "twotone" : "solid", s * 2, c)}</div><div class="label" style="width:70px">${s}px</div><div class="label" style="font-family:monospace;font-size:20px">${c.toUpperCase()}</div></div>`)
    .join("");
  slides.push(page(`<div class="slide">${copy("Any size, any color", "Pick 16 to 48px and any color before you insert. No cleanup afterwards.")}<div class="visual" style="gap:56px">${panel(panelColor).replace('class="panel"', 'class="panel" style="width:430px"').replace("width:576px", "")}<div style="display:flex;flex-direction:column;gap:22px">${sizes}</div></div></div>`.replace('<img src', '<img style="width:430px" src')));

  // 5. Click or drag
  const canvasIcons = ["house", "magnifying", "bell", "person-circle"]
    .map((slug, i) => `<div style="display:flex;flex-direction:column;align-items:center;gap:8px;color:#616161;font-size:18px"><span style="display:grid;place-items:center;width:56px;height:56px;${i === 0 ? "outline:2px solid #0d99ff;outline-offset:2px" : ""}">${icon(slug, i === 0 ? "solid" : "stroke", 40, i === 0 ? "#0a0a0a" : "#8a8a8a")}</span><span>${["Home", "Search", "Alerts", "Profile"][i]}</span></div>`)
    .join("");
  const canvas = `<div style="position:relative;width:1000px;height:780px;border-radius:24px;background:#f0f0f0;background-image:radial-gradient(#d6d6d6 1.5px,transparent 1.5px);background-size:28px 28px;overflow:hidden">
    <div style="position:absolute;left:70px;top:90px;font-size:18px;color:#8a8a8a">App / Home</div>
    <div style="position:absolute;left:70px;top:120px;width:390px;height:600px;background:#fff;border-radius:18px;box-shadow:0 1px 3px rgba(0,0,0,.08)">
      <div style="margin:28px;height:180px;border-radius:14px;background:#f2f2f2"></div>
      <div style="margin:0 28px;height:22px;width:220px;border-radius:6px;background:#ececec"></div>
      <div style="margin:14px 28px;height:22px;width:160px;border-radius:6px;background:#f2f2f2"></div>
      <div style="position:absolute;left:0;right:0;bottom:0;height:104px;border-top:1px solid #eee;display:flex;justify-content:space-around;align-items:center">${canvasIcons}</div>
    </div>
    <div style="position:absolute;right:56px;top:56px;transform:scale(.68);transform-origin:top right">${panel(panelAll)}</div>
  </div>`;
  slides.push(page(`<div class="slide" style="gap:64px">${copy("Click or drag onto your canvas", "Icons land as clean, editable vectors, named like “House / Solid”.").replace('flex:0 0 640px', '')}<div class="visual">${canvas}</div></div>`.replace('<div class="copy">', '<div class="copy" style="flex:0 0 560px">')));

  // 6. Categories
  const cats = [...new Set(ICONS.map((i) => i.category))];
  const perCat = cats.map((c) => ICONS.find((i) => i.category === c).slug);
  const extra = ICONS.filter((_, i) => i % 23 === 5).map((i) => i.slug);
  const many = [...new Set([...perCat, ...extra])].slice(0, 56);
  const dense = many.map((slug, i) => `<div style="display:grid;place-items:center;width:104px;height:104px">${icon(slug, ["stroke", "solid", "twotone"][i % 3], 44)}</div>`).join("");
  slides.push(page(`<div class="slide">${copy("1,253 icons in 34 categories", "From arrows and UI to food, money, weather and more. New icons appear in the plugin automatically.")}<div class="visual"><div style="display:grid;grid-template-columns:repeat(8,104px);gap:6px">${dense}</div></div></div>`));

  // 7. License
  const item = (ok, text) => `<div class="check"><i style="background:${ok ? "#0a0a0a" : "#f2f2f2"};color:${ok ? "#fff" : "#0a0a0a"}">${ok ? "✓" : "✕"}</i><span>${text}</span></div>`;
  slides.push(page(`<div class="slide">${copy("Free to use, with credit", "Lite Icons License. Read it at liteicons.vercel.app/license")}<div class="visual"><div style="padding:56px 64px;border:2px solid #e8e8e8;border-radius:28px;background:#fafafa;width:760px">
    <div style="font-size:24px;color:#616161;margin-bottom:6px">You can</div>
    ${item(true, "Use them in personal and commercial work")}${item(true, "Edit, recolor and resize them")}${item(true, "Share them, with credit to Lite Icons")}
    <div style="font-size:24px;color:#616161;margin:44px 0 6px">You can’t</div>
    ${item(false, "Resell the icons or sell them as an icon pack")}
    <div style="margin-top:48px;padding-top:28px;border-top:2px solid #e8e8e8;font-size:26px;color:#616161">Browse every icon at <b style="color:#0a0a0a">liteicons.vercel.app</b></div>
  </div></div></div>`));

  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  for (let i = 0; i < slides.length; i++) {
    await p.setContent(slides[i]);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(150);
    const file = path.join(OUT, `carousel-${String(i + 2).padStart(2, "0")}.png`);
    await p.screenshot({ path: file });
    console.log(file);
  }
  fs.copyFileSync(path.join(ROOT, "figma-plugin/assets/cover.png"), path.join(OUT, "carousel-01.png"));
  await browser.close();
})();
