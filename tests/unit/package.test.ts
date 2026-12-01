import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { beforeAll, describe, expect, it } from "vitest";
import { buildPackage, componentBase, parseBody } from "../../scripts/build-package";

// Built inside node_modules so the generated files resolve "react" like a real install.
const pkg = path.resolve(__dirname, "../../node_modules/.cache/lite-icons-test");
const dist = path.join(pkg, "dist");
const root = path.resolve(__dirname, "../..");
type Mod = Record<string, (props?: object) => unknown>;
let esm: Mod;

beforeAll(async () => {
  buildPackage(dist);
  esm = await import(pathToFileURL(path.join(dist, "index.js")).href);
}, 120_000);

const render = (name: string, props: object = {}) => renderToStaticMarkup(createElement(esm[name] as never, props));
const paths = (svg: string) => [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]);

describe("npm package lite-icons", () => {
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
    for (const n of ["HeartIcon", "HeartSolidIcon", "HeartTwotoneIcon", "ArrowRightIcon"]) expect(esm[n]).toBeDefined();
  });

  it("renders exactly the website's artwork", () => {
    for (const [name, style] of [
      ["HeartIcon", "stroke"],
      ["HeartSolidIcon", "solid"],
      ["HeartTwotoneIcon", "twotone"],
    ] as const) {
      const source = fs.readFileSync(path.join(root, "icons", style, "heart.svg"), "utf8");
      expect(paths(render(name))).toEqual(paths(source));
    }
  });

  it("is decorative by default, accessible with a title, and sizes and colors", () => {
    const plain = render("HeartIcon");
    expect(plain).toContain('aria-hidden="true"');
    expect(plain).toContain('width="24"');
    expect(plain).toContain('fill="currentColor"');
    const titled = render("HeartIcon", { title: "Like", size: 32, color: "#e11d48", className: "x" });
    expect(titled).toContain('role="img"');
    expect(titled).toContain("<title>Like</title>");
    expect(titled).not.toContain("aria-hidden");
    expect(titled).toContain('width="32"');
    expect(titled).toContain('fill="#e11d48"');
    expect(titled).toContain('class="x"');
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
      `import { HeartIcon, HeartSolidIcon, type LiteIconProps } from "./dist/index.js";
import { HeartIcon as Solid } from "./dist/solid.js";
const p: LiteIconProps = { size: 20, title: "Like" };
export const a = <HeartIcon {...p} className="x" onClick={() => {}} />;
export const b = <HeartSolidIcon color="#000" />;
export const c = <Solid size="1em" />;
// @ts-expect-error unknown prop
export const d = <HeartIcon notAProp />;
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
    fs.writeFileSync(entry, 'import { HeartIcon, StarSolidIcon } from "./dist/index.js";\nexport { HeartIcon, StarSolidIcon };\n');
    const out = await build({ entryPoints: [entry], bundle: true, write: false, format: "esm", minify: true, external: ["react"] });
    const code = out.outputFiles[0].text;
    expect(code.length).toBeLessThan(8_000); // the whole library is about 4.7 MB of source
    expect(code).not.toContain("AudioDescription");
  });
});
