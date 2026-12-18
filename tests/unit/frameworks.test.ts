import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { beforeAll, describe, expect, it } from "vitest";
import { buildAngular, buildAstro, buildReactNative, buildSvelte, buildVue } from "../../scripts/build-frameworks";

// Each package is built inside node_modules so the generated files resolve their framework like a real install.
const root = path.resolve(__dirname, "../..");
const cache = path.join(root, "node_modules/.cache");
const N = 1253 * 3;
const ids = (html: string) => [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);

function typecheck(file: string, source: string, extra: ts.CompilerOptions = {}) {
  fs.writeFileSync(file, source);
  const program = ts.createProgram([file], {
    strict: true,
    noEmit: true,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ES2022,
    lib: ["lib.es2022.d.ts", "lib.dom.d.ts"],
    skipLibCheck: true,
    types: [],
    ...extra,
  });
  return ts.getPreEmitDiagnostics(program).map((d) => ts.flattenDiagnosticMessageText(d.messageText, "\n"));
}

describe("npm package @liteds/icons-vue", () => {
  const pkg = path.join(cache, "lite-icons-vue-test");
  const dist = path.join(pkg, "dist");
  let mod: Record<string, unknown>;
  let renderToString: typeof import("vue/server-renderer").renderToString;
  let vue: typeof import("vue");
  beforeAll(async () => {
    buildVue(dist);
    mod = await import(pathToFileURL(path.join(dist, "index.js")).href);
    vue = await import("vue");
    ({ renderToString } = await import("vue/server-renderer"));
  }, 120_000);
  const render = (comps: [string, object][]) =>
    renderToString(vue.createSSRApp({ render: () => vue.h("div", comps.map(([n, p]) => vue.h(mod[n] as never, p))) }));

  it("exports three components per icon plus createIcon", () => {
    const names = Object.keys(mod).filter((k) => k !== "createIcon" && k.endsWith("Icon"));
    expect(names).toHaveLength(N);
    expect(typeof mod.createIcon).toBe("function");
  });

  it("renders an accessible, recolorable SVG with unique mask ids", async () => {
    const html = await render([
      ["HeartSolidIcon", { size: 32, color: "red", title: "Like", class: "x" }],
      ["HearingAidSolidIcon", {}],
      ["HearingAidSolidIcon", {}],
      ["HeartStrokeIcon", {}],
    ]);
    expect(html).toContain('width="32"');
    expect(html).toContain('fill="red"');
    expect(html).toContain('role="img"');
    expect(html).toContain("<title>Like</title>");
    expect(html).toContain('class="x"');
    expect(html).toContain('aria-hidden="true"');
    const masks = ids(html);
    expect(masks.length).toBeGreaterThanOrEqual(2);
    expect(new Set(masks).size).toBe(masks.length);
    expect(html).not.toMatch(/fillRule|clipRule/);
    const toned = await render([["HeartTwotoneIcon", { secondaryColor: "#e11d48" }]]);
    expect(toned).toContain('fill="#e11d48"');
    expect(toned).not.toContain("opacity");
  });

  it("works with require() and TypeScript", () => {
    const req = createRequire(path.join(dist, "x.cjs"));
    expect(typeof req("./index.cjs").HeartStrokeIcon).toBe("object");
    expect(typeof req("./solid.cjs").HeartIcon).toBe("object");
    const errors = typecheck(
      path.join(pkg, "usage.ts"),
      `import { HeartStrokeIcon, HeartSolidIcon, type LiteIconProps } from "./dist/index.js";
import { h } from "vue";
const p: LiteIconProps = { size: 20, title: "Like" };
export const a = h(HeartStrokeIcon, p);
export const b = h(HeartSolidIcon, { color: "#000" });
// @ts-expect-error wrong prop type
export const c: LiteIconProps = { size: true };
`,
    );
    expect(errors).toEqual([]);
  });
});

describe("npm package @liteds/icons-react-native", () => {
  const pkg = path.join(cache, "lite-icons-react-native-test");
  const dist = path.join(pkg, "dist");
  let mod: Record<string, unknown>;
  beforeAll(async () => {
    // A stand-in for react-native-svg that renders plain SVG tags, so the output can be inspected.
    const fake = path.join(pkg, "node_modules/react-native-svg");
    const tags = ["Circle", "ClipPath", "Defs", "Ellipse", "G", "Line", "Mask", "Path", "Polygon", "Polyline", "Rect"];
    const body = `const make = (tag) => (props) => { const { accessible, accessibilityRole, accessibilityLabel, children, ...rest } = props; return createElement(tag, { ...rest, "data-label": accessibilityLabel, "data-role": accessibilityRole }, children); };
const Svg = make("svg");
${tags.map((t) => `const ${t} = make("${t === "ClipPath" ? "clipPath" : t.toLowerCase()}");`).join("\n")}`;
    fs.mkdirSync(fake, { recursive: true });
    fs.writeFileSync(path.join(fake, "package.json"), JSON.stringify({ name: "react-native-svg", exports: { import: "./index.mjs", require: "./index.cjs", types: "./index.d.ts" }, types: "./index.d.ts" }));
    fs.writeFileSync(path.join(fake, "index.mjs"), `import { createElement } from "react";\n${body}\nexport default Svg;\nexport { Svg, ${tags.join(", ")} };\n`);
    fs.writeFileSync(path.join(fake, "index.cjs"), `const { createElement } = require("react");\n${body}\nmodule.exports = { default: Svg, Svg, ${tags.join(", ")} };\n`);
    fs.writeFileSync(path.join(fake, "index.d.ts"), `export interface SvgProps { width?: number | string; height?: number | string; viewBox?: string; fill?: string; style?: unknown; testID?: string; accessibilityLabel?: string; }\n`);
    buildReactNative(dist);
    mod = await import(pathToFileURL(path.join(dist, "index.js")).href);
  }, 120_000);

  it("renders react-native-svg elements with unique mask ids and an accessible label", () => {
    const html = renderToStaticMarkup(
      createElement("div", null, [
        createElement(mod.HeartTwotoneIcon as never, { key: 1, size: 28, color: "blue", title: "Like" }),
        createElement(mod.HearingAidSolidIcon as never, { key: 2 }),
        createElement(mod.HearingAidSolidIcon as never, { key: 3 }),
      ]),
    );
    expect(html).toContain('width="28"');
    expect(html).toContain('fill="blue"');
    expect(html).toContain('data-label="Like"');
    expect(html).toContain('data-role="image"');
    expect(html).toContain('opacity=".2"');
    const masks = ids(html);
    expect(masks).toHaveLength(2);
    expect(new Set(masks).size).toBe(2);
    expect(Object.keys(mod).filter((k) => k !== "createIcon" && k.endsWith("Icon"))).toHaveLength(N);
    const toned = renderToStaticMarkup(createElement(mod.HeartTwotoneIcon as never, { secondaryColor: "#e11d48" }));
    expect(toned).toContain('fill="#e11d48"');
    expect(toned).not.toContain("opacity");
  });

  it("works with require() and TypeScript", () => {
    const req = createRequire(path.join(dist, "x.cjs"));
    expect(typeof req("./index.cjs").HeartStrokeIcon).toBe("object");
    const errors = typecheck(
      path.join(pkg, "usage.tsx"),
      `import { HeartStrokeIcon, type LiteIconProps } from "./dist/index.js";
const p: LiteIconProps = { size: 20, title: "Like", testID: "x" };
export const a = <HeartStrokeIcon {...p} />;
// @ts-expect-error unknown prop
export const b = <HeartStrokeIcon notAProp />;
`,
      { jsx: ts.JsxEmit.ReactJSX, typeRoots: [path.join(root, "node_modules/@types")], types: ["react"] },
    );
    expect(errors).toEqual([]);
  });
});

describe("npm package @liteds/icons-svelte", () => {
  const pkg = path.join(cache, "lite-icons-svelte-test");
  const dist = path.join(pkg, "dist");
  const out = path.join(pkg, "compiled");
  beforeAll(() => buildSvelte(dist), 120_000);

  it("ships one component per icon and style, and every file compiles", async () => {
    const { compile } = await import("svelte/compiler");
    let files = 0;
    for (const style of ["stroke", "solid", "twotone"]) {
      for (const f of fs.readdirSync(path.join(dist, style))) {
        compile(fs.readFileSync(path.join(dist, style, f), "utf8"), { generate: "server", filename: f });
        files++;
      }
    }
    expect(files).toBe(N);
    const index = fs.readFileSync(path.join(dist, "index.js"), "utf8");
    expect(index).toContain("HeartIcon as HeartSolidIcon");
  }, 120_000);

  it("renders on the server with props, a title and unique mask ids", async () => {
    const { compile } = await import("svelte/compiler");
    const { render } = await import("svelte/server");
    const emit = (from: string, to: string) => {
      const js = compile(fs.readFileSync(path.join(dist, from), "utf8"), { generate: "server", filename: from }).js.code.replace('"../Icon.svelte"', '"../Icon.js"');
      fs.mkdirSync(path.dirname(path.join(out, to)), { recursive: true });
      fs.writeFileSync(path.join(out, to), js);
    };
    emit("Icon.svelte", "Icon.js");
    emit("solid/HearingAidIcon.svelte", "solid/HearingAidIcon.js");
    emit("twotone/HeartIcon.svelte", "twotone/HeartIcon.js");
    const aid = (await import(pathToFileURL(path.join(out, "solid/HearingAidIcon.js")).href)).default;
    const heart = (await import(pathToFileURL(path.join(out, "twotone/HeartIcon.js")).href)).default;
    const a = render(aid, { props: {} }).body;
    const b = render(aid, { props: {} }).body;
    const c = render(heart, { props: { size: 40, color: "green", title: "Like", class: "x" } }).body;
    expect(c).toContain('width="40"');
    expect(c).toContain('fill="green"');
    expect(c).toContain("<title>Like</title>");
    expect(c).toContain('class="x"');
    expect(a).toContain('aria-hidden="true"');
    expect(ids(a)[0]).not.toBe(ids(b)[0]);
    expect(c).toContain('opacity=".2"');
    const toned = render(heart, { props: { secondaryColor: "#e11d48" } }).body;
    expect(toned).toContain('fill="#e11d48"');
    expect(toned).not.toContain("opacity");
  });

  it("type-checks", () => {
    const errors = typecheck(
      path.join(pkg, "usage.ts"),
      `import { HeartStrokeIcon, HeartSolidIcon, Icon, type LiteIconProps } from "./dist/index.js";
const p: LiteIconProps = { size: 20, title: "Like" };
export const all = [HeartStrokeIcon, HeartSolidIcon, Icon, p];
`,
    );
    expect(errors).toEqual([]);
  });
});

describe("npm package @liteds/icons-astro", () => {
  const pkg = path.join(cache, "lite-icons-astro-test");
  const dist = path.join(pkg, "dist");
  beforeAll(() => buildAstro(dist), 120_000);

  it("ships one component per icon and style, and every file compiles", async () => {
    const { transform } = await import("@astrojs/compiler");
    expect(fs.readFileSync(path.join(dist, "Icon.astro"), "utf8")).toMatch(/secondaryColor \? ids\.replace/);
    const files = ["Icon.astro", ...["stroke", "solid", "twotone"].flatMap((s) => fs.readdirSync(path.join(dist, s)).map((f) => `${s}/${f}`))];
    expect(files).toHaveLength(N + 1);
    const errors: string[] = [];
    for (const f of files) {
      const r = await transform(fs.readFileSync(path.join(dist, f), "utf8"), { filename: f });
      for (const d of r.diagnostics) if (d.severity === 1) errors.push(`${f}: ${d.text}`);
    }
    expect(errors).toEqual([]);
    const icon = await transform(fs.readFileSync(path.join(dist, "Icon.astro"), "utf8"), { filename: "Icon.astro" });
    expect(icon.code).toContain("viewBox");
  }, 300_000);

  it("type-checks", () => {
    const errors = typecheck(
      path.join(pkg, "usage.ts"),
      `import { HeartStrokeIcon, HeartTwotoneIcon, type LiteIconProps } from "./dist/index.js";
const p: LiteIconProps = { size: 20, title: "Like" };
export const all = [HeartStrokeIcon, HeartTwotoneIcon, p];
`,
    );
    expect(errors).toEqual([]);
  });
});

describe("npm package @liteds/icons-angular", () => {
  const pkg = path.join(cache, "lite-icons-angular-test");
  const dist = path.join(pkg, "dist");
  let mod: Record<string, unknown>;
  beforeAll(async () => {
    buildAngular(dist);
    // Apps link partially compiled libraries at build time (Angular CLI); in a plain test the JIT compiler does it.
    await import("@angular/compiler");
    mod = await import(pathToFileURL(path.join(dist, "index.js")).href);
  }, 300_000);

  it("ships a partially compiled standalone component and the icon data", () => {
    const js = fs.readFileSync(path.join(dist, "lite-icon.component.js"), "utf8");
    expect(js).toContain("ɵɵngDeclareComponent");
    expect(js).toContain('selector: "lite-icon"');
    expect(js).toContain("isStandalone: true");
    // The data names follow the core package (heartStrokeIcon …); the "Create" icon is createIcon here.
    expect(Object.keys(mod).filter((k) => k !== "LiteIconComponent")).toHaveLength(N);
    expect(mod.heartSolidIcon).toContain("<path");
  });

  it("renders the icon into its element with unique mask ids", () => {
    type Comp = { icon: string; size: number | string; color: string; secondaryColor?: string; title?: string; ngOnChanges(): void };
    const Ctor = mod.LiteIconComponent as new (el: unknown, r: unknown) => Comp;
    const make = () => {
      const el = { nativeElement: { innerHTML: "" } };
      const renderer = { setProperty: (n: { innerHTML: string }, k: string, v: string) => ((n as Record<string, string>)[k] = v) };
      return { comp: new Ctor(el, renderer), el };
    };
    const a = make();
    a.comp.icon = mod.hearingAidSolidIcon as string;
    a.comp.size = 32;
    a.comp.color = "red";
    a.comp.title = 'Aid "1"';
    a.comp.ngOnChanges();
    const b = make();
    b.comp.icon = mod.hearingAidSolidIcon as string;
    b.comp.ngOnChanges();
    expect(a.el.nativeElement.innerHTML).toContain('width="32"');
    expect(a.el.nativeElement.innerHTML).toContain('fill="red"');
    expect(a.el.nativeElement.innerHTML).toContain("<title>Aid &quot;1&quot;</title>");
    expect(b.el.nativeElement.innerHTML).toContain('aria-hidden="true"');
    expect(ids(a.el.nativeElement.innerHTML)[0]).not.toBe(ids(b.el.nativeElement.innerHTML)[0]);
    const c = make();
    c.comp.icon = mod.heartTwotoneIcon as string;
    c.comp.secondaryColor = "#e11d48";
    c.comp.ngOnChanges();
    expect(c.el.nativeElement.innerHTML).toContain('fill="#e11d48"');
    expect(c.el.nativeElement.innerHTML).not.toContain("opacity");
  });

  it("type-checks", () => {
    const errors = typecheck(
      path.join(pkg, "usage.ts"),
      `import { LiteIconComponent, heartStrokeIcon, heartSolidIcon } from "./dist/index.js";
import { heartIcon as twotone } from "./dist/twotone.js";
export const all: [unknown, string, string, string] = [LiteIconComponent, heartStrokeIcon, heartSolidIcon, twotone];
`,
      { experimentalDecorators: true },
    );
    expect(errors).toEqual([]);
  });
});
