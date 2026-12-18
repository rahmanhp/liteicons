import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { beforeAll, describe, expect, it } from "vitest";
import { buildCore, buildReact, componentBase, coreName, parseBody } from "../../scripts/build-package";

// Built inside node_modules so the generated files resolve "react" like a real install.
const pkg = path.resolve(__dirname, "../../node_modules/.cache/lite-icons-react-test");
const dist = path.join(pkg, "dist");
const root = path.resolve(__dirname, "../..");
type Mod = Record<string, (props?: object) => unknown>;
let esm: Mod;

beforeAll(async () => {
  buildReact(dist);
  esm = await import(pathToFileURL(path.join(dist, "index.js")).href);
}, 120_000);

const render = (name: string, props: object = {}) => renderToStaticMarkup(createElement(esm[name] as never, props));
const paths = (svg: string) => [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]);

describe("npm package @liteds/icons-react", () => {
  it("parses the icon SVG into React-ready nodes", () => {
    expect(parseBody('<path d="M0 0" fill-rule="evenodd"/><g mask="url(#a)"><path d="M1 1"/></g>')).toEqual([
      ["path", { d: "M0 0", fillRule: "evenodd" }],
      ["g", { mask: "url(#a)" }, [["path", { d: "M1 1" }]]],
    ]);
    expect(componentBase("arrow-right")).toBe("ArrowRight");
    expect(componentBase("3d-box")).toBe("Icon3dBox");
  });

  it("exports three components per icon plus createIcon, with unique names", () => {
    const names = Object.keys(esm).filter((k) => k !== "createIcon" && k.endsWith("Icon"));
    expect(names).toHaveLength(1253 * 3);
    expect(new Set(names).size).toBe(names.length);
    expect(typeof esm.createIcon).toBe("function");
    for (const n of ["HeartStrokeIcon", "HeartSolidIcon", "HeartTwotoneIcon", "ArrowRightStrokeIcon"]) expect(esm[n]).toBeDefined();
  });

  it("renders exactly the website's artwork", () => {
    for (const [name, style] of [
      ["HeartStrokeIcon", "stroke"],
      ["HeartSolidIcon", "solid"],
      ["HeartTwotoneIcon", "twotone"],
    ] as const) {
      const source = fs.readFileSync(path.join(root, "icons", style, "heart.svg"), "utf8");
      expect(paths(render(name))).toEqual(paths(source));
    }
  });

  it("is decorative by default, accessible with a title, and sizes and colors", () => {
    const plain = render("HeartStrokeIcon");
    expect(plain).toContain('aria-hidden="true"');
    expect(plain).toContain('width="24"');
    expect(plain).toContain('fill="currentColor"');
    const titled = render("HeartStrokeIcon", { title: "Like", size: 32, color: "#e11d48", className: "x" });
    expect(titled).toContain('role="img"');
    expect(titled).toContain("<title>Like</title>");
    expect(titled).not.toContain("aria-hidden");
    expect(titled).toContain('width="32"');
    expect(titled).toContain('fill="#e11d48"');
    expect(titled).toContain('class="x"');
  });

  it("colors the Twotone second tone with secondaryColor", () => {
    expect(render("HeartTwotoneIcon")).toContain('opacity=".2"');
    const toned = render("HeartTwotoneIcon", { color: "#111", secondaryColor: "#e11d48" });
    expect(toned).toContain('fill="#e11d48"');
    expect(toned).not.toContain("opacity");
    expect(render("HeartStrokeIcon", { secondaryColor: "#e11d48" })).not.toContain("#e11d48");
  });

  it("gives masked icons unique ids, so two on one page don't clash", () => {
    const html = renderToStaticMarkup(createElement(Fragment, null, createElement(esm.SmileySolidIcon as never), createElement(esm.SmileySolidIcon as never)));
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);
    for (const id of ids) expect(html).toContain(`url(#${id})`);
  });

  it("works with require() and per-style entry points", () => {
    const req = createRequire(path.join(dist, "x.cjs"));
    const cjs = req("./index.cjs");
    expect(cjs.HeartSolidIcon).toBeDefined();
    expect(req("./solid.cjs").HeartIcon).toBeDefined();
    expect(renderToStaticMarkup(createElement(req("./twotone.cjs").HeartIcon))).toContain('opacity=".2"');
  });

  it("type-checks in a TypeScript project", () => {
    const file = path.join(pkg, "usage.tsx");
    fs.writeFileSync(
      file,
      `import { HeartStrokeIcon, HeartSolidIcon, type LiteIconProps } from "./dist/index.js";
import { HeartIcon as Solid } from "./dist/solid.js";
const p: LiteIconProps = { size: 20, title: "Like" };
export const a = <HeartStrokeIcon {...p} className="x" onClick={() => {}} />;
export const b = <HeartSolidIcon color="#000" />;
export const c = <Solid size="1em" />;
// @ts-expect-error unknown prop
export const d = <HeartStrokeIcon notAProp />;
`,
    );
    const program = ts.createProgram([file], {
      strict: true,
      noEmit: true,
      jsx: ts.JsxEmit.ReactJSX,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      target: ts.ScriptTarget.ES2020,
      skipLibCheck: true,
      types: [],
      typeRoots: [path.join(root, "node_modules/@types")],
    });
    const errors = ts.getPreEmitDiagnostics(program).map((d) => ts.flattenDiagnosticMessageText(d.messageText, "\n"));
    expect(errors).toEqual([]);
  });
});

describe("npm package tree-shaking", () => {
  it("bundles only the icons you import", async () => {
    const { build } = await import("esbuild");
    const entry = path.join(pkg, "entry.js");
    fs.writeFileSync(entry, 'import { HeartStrokeIcon, StarSolidIcon } from "./dist/index.js";\nexport { HeartStrokeIcon, StarSolidIcon };\n');
    const out = await build({ entryPoints: [entry], bundle: true, write: false, format: "esm", minify: true, external: ["react"] });
    const code = out.outputFiles[0].text;
    expect(code.length).toBeLessThan(8_000); // the whole library is about 4.7 MB of source
    expect(code).not.toContain("AudioDescription");
  });
});

describe("npm package @liteds/icons (core)", () => {
  const corePkg = path.resolve(__dirname, "../../node_modules/.cache/lite-icons-core-test");
  const coreDist = path.join(corePkg, "dist");
  type Core = Record<string, string> & { toSvg: (icon: string, o?: object) => string };
  let core: Core;

  beforeAll(async () => {
    buildCore(coreDist);
    core = await import(pathToFileURL(path.join(coreDist, "index.js")).href);
  }, 120_000);

  it("names icons safely for JavaScript", () => {
    expect(coreName("arrow-right")).toBe("arrowRight");
    expect(coreName("3d-box")).toBe("icon3dBox");
    expect(core.newStrokeIcon).toBeDefined(); // "new" is a reserved word; the suffix keeps it usable
    const names = Object.keys(core).filter((k) => k.endsWith("Icon"));
    expect(names).toHaveLength(1253 * 3);
  });

  it("turns icon data into the website's SVG", () => {
    for (const [name, style] of [
      ["heartStrokeIcon", "stroke"],
      ["heartSolidIcon", "solid"],
      ["heartTwotoneIcon", "twotone"],
    ] as const) {
      const source = fs.readFileSync(path.join(root, "icons", style, "heart.svg"), "utf8");
      expect(paths(core.toSvg(core[name]))).toEqual(paths(source));
    }
  });

  it("handles size, color, title, class and escaping", () => {
    const plain = core.toSvg(core.heartStrokeIcon);
    expect(plain).toContain('width="24"');
    expect(plain).toContain('fill="currentColor"');
    expect(plain).toContain('aria-hidden="true"');
    const titled = core.toSvg(core.heartStrokeIcon, { size: 32, color: "#e11d48", title: 'Say "hi" <3', className: "a b" });
    expect(titled).toContain('role="img"');
    expect(titled).toContain("<title>Say &quot;hi&quot; &lt;3</title>");
    expect(titled).toContain('class="a b"');
    expect(titled).toContain('width="32"');
  });

  it("colors the Twotone second tone with secondaryColor, escaped", () => {
    expect(core.toSvg(core.heartTwotoneIcon)).toContain('opacity=".2"');
    const toned = core.toSvg(core.heartTwotoneIcon, { secondaryColor: 'red"x' });
    expect(toned).toContain('fill="red&quot;x"');
    expect(toned).not.toContain("opacity");
  });

  it("gives every call its own mask ids", () => {
    const html = core.toSvg(core.smileySolidIcon) + core.toSvg(core.smileySolidIcon);
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(2);
    for (const id of ids) expect(html).toContain(`url(#${id})`);
  });

  it("works with require(), per-style entries and TypeScript", () => {
    const req = createRequire(path.join(coreDist, "x.cjs"));
    expect(req("./index.cjs").toSvg(req("./solid.cjs").heartIcon)).toContain("<svg");
    const file = path.join(corePkg, "usage.ts");
    fs.writeFileSync(
      file,
      `import { heartStrokeIcon, toSvg, createSvgElement, type ToSvgOptions } from "./dist/index.js";
const o: ToSvgOptions = { size: 20, title: "Like" };
export const s: string = toSvg(heartStrokeIcon, o);
export const make = () => createSvgElement(heartStrokeIcon).setAttribute("data-x", "1");
// @ts-expect-error wrong option
toSvg(heartStrokeIcon, { sizes: 2 });
`,
    );
    const program = ts.createProgram([file], {
      strict: true,
      noEmit: true,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      target: ts.ScriptTarget.ES2020,
      lib: ["lib.es2020.d.ts", "lib.dom.d.ts"],
      skipLibCheck: true,
      types: [],
    });
    expect(ts.getPreEmitDiagnostics(program).map((d) => ts.flattenDiagnosticMessageText(d.messageText, "\n"))).toEqual([]);
  });

  it("bundles only the icons you import", async () => {
    const { build } = await import("esbuild");
    const entry = path.join(corePkg, "entry.js");
    fs.writeFileSync(entry, 'export { heartStrokeIcon, toSvg } from "./dist/index.js";\n');
    const out = await build({ entryPoints: [entry], bundle: true, write: false, format: "esm", minify: true });
    expect(out.outputFiles[0].text.length).toBeLessThan(4_000);
  });
});
