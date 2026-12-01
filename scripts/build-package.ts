/**
 * Builds the npm package `lite-icons` (React components) into packages/lite-icons/dist from icons/.
 *
 *   lite-icons            HeartIcon (Stroke), HeartSolidIcon, HeartTwotoneIcon, … + createIcon, icons (metadata)
 *   lite-icons/stroke     HeartIcon … (Stroke only)
 *   lite-icons/solid      HeartIcon … (Solid only)
 *   lite-icons/twotone    HeartIcon … (Twotone only)
 *   lite-icons/icons.json metadata: name, slug, category, tags, component names
 *
 * Every file is generated in ESM (.js) and CommonJS (.cjs) with TypeScript declarations. Run with
 * `npm run package:build`; `npm run package:pack` makes a tarball to inspect.
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(__dirname, "..");
const STYLES = ["stroke", "solid", "twotone"] as const;
type Style = (typeof STYLES)[number];
type Meta = { name: string; slug: string; category: string };
type Node = [string, Record<string, string>, Node[]?];

const ATTR: Record<string, string> = { "fill-rule": "fillRule", "clip-rule": "clipRule" };

/** Parses the small SVG subset the extractor writes (svg > defs/mask/rect/path/g) into [tag, attrs, children]. */
export function parseBody(body: string): Node[] {
  const out: Node[] = [];
  const stack: Node[][] = [out];
  const re = /<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(body))) {
    const [, closing, tag, rawAttrs, selfClosing] = m;
    if (closing) {
      stack.pop();
      continue;
    }
    const attrs: Record<string, string> = {};
    for (const a of rawAttrs.matchAll(/([a-zA-Z:-]+)="([^"]*)"/g)) attrs[ATTR[a[1]] ?? a[1]] = a[2];
    const node: Node = [tag, attrs];
    stack[stack.length - 1].push(node);
    if (!selfClosing) {
      node[2] = [];
      stack.push(node[2]);
    }
  }
  return out;
}

export function componentBase(slug: string) {
  const pascal = slug
    .split("-")
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join("");
  return /^\d/.test(pascal) ? `Icon${pascal}` : pascal;
}

const SUFFIX: Record<Style, string> = { stroke: "", solid: "Solid", twotone: "Twotone" };

const CREATE_ICON_ESM = `import { createElement, forwardRef, useId } from "react";

const SVG_NS = "http://www.w3.org/2000/svg";

function render(nodes, prefix, key) {
  return nodes.map((node, i) => {
    const [tag, attrs, children] = node;
    const props = { key: key + i };
    for (const name in attrs) {
      let value = attrs[name];
      // Masks get ids unique to this rendered icon, so several icons can share a page.
      if (name === "id") value = prefix + value;
      else if (typeof value === "string" && value.startsWith("url(#")) value = "url(#" + prefix + value.slice(5);
      props[name] = value;
    }
    return createElement(tag, props, children ? render(children, prefix, key + i + "-") : undefined);
  });
}

/**
 * Creates a Lite Icons React component from parsed SVG nodes.
 * Props: size (default 24), color (default "currentColor"), title (makes the icon an accessible image),
 * plus any SVG attribute.
 */
export function createIcon(displayName, nodes) {
  const Icon = forwardRef(function LiteIcon({ size = 24, color = "currentColor", title, children, ...rest }, ref) {
    const prefix = "li" + useId().replace(/[^a-zA-Z0-9_-]/g, "") + "-";
    return createElement(
      "svg",
      {
        ref,
        xmlns: SVG_NS,
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: color,
        role: title ? "img" : undefined,
        "aria-hidden": title ? undefined : true,
        focusable: "false",
        ...rest,
      },
      title ? createElement("title", null, title) : null,
      render(nodes, prefix, ""),
      children,
    );
  });
  Icon.displayName = displayName;
  return Icon;
}
`;

const CREATE_ICON_DTS = `import type { ForwardRefExoticComponent, RefAttributes, SVGProps } from "react";

export interface LiteIconProps extends Omit<SVGProps<SVGSVGElement>, "ref" | "color"> {
  /** Width and height. Default 24. */
  size?: number | string;
  /** Icon color. Default "currentColor", so it follows the text color. */
  color?: string;
  /** Accessible name. Without it the icon is decorative (aria-hidden). */
  title?: string;
}

export type LiteIcon = ForwardRefExoticComponent<LiteIconProps & RefAttributes<SVGSVGElement>>;

export type IconNode = [tag: string, attrs: Record<string, string>, children?: IconNode[]];

export declare function createIcon(displayName: string, nodes: IconNode[]): LiteIcon;
`;

/** ESM → CommonJS for the simple, generated modules in this package. */
function toCjs(esm: string) {
  return (
    '"use strict";\n' +
    esm
      .replace(/^import \{([^}]+)\} from "react";$/m, 'const {$1} = require("react");')
      .replace(/^import \{ createIcon \} from "\.\/create-icon\.js";$/m, 'const { createIcon } = require("./create-icon.cjs");')
      .replace(/^export function (\w+)/gm, "exports.$1 = $1;\nfunction $1")
      .replace(/^export const (\w+) = /gm, "exports.$1 = ")
  );
}

export function buildPackage(outDir = path.join(root, "packages/lite-icons/dist")) {
  const manifest: Meta[] = JSON.parse(fs.readFileSync(path.join(root, "icons/manifest.json"), "utf8"));
  const tags: Record<string, string[]> = JSON.parse(fs.readFileSync(path.join(root, "icons/tags.json"), "utf8"));
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  // create-icon
  fs.writeFileSync(path.join(outDir, "create-icon.js"), CREATE_ICON_ESM);
  const cjsCreate = CREATE_ICON_ESM.replace('import { createElement, forwardRef, useId } from "react";', 'const { createElement, forwardRef, useId } = require("react");').replace(
    /^export function createIcon/m,
    "function createIcon",
  );
  fs.writeFileSync(path.join(outDir, "create-icon.cjs"), `"use strict";\n${cjsCreate}\nexports.createIcon = createIcon;\n`);
  fs.writeFileSync(path.join(outDir, "create-icon.d.ts"), CREATE_ICON_DTS);
  fs.writeFileSync(path.join(outDir, "create-icon.d.cts"), CREATE_ICON_DTS);

  // One module per style; every export is a pure call, so bundlers keep only the icons you import.
  const names: Record<Style, string[]> = { stroke: [], solid: [], twotone: [] };
  for (const style of STYLES) {
    const lines = ['import { createIcon } from "./create-icon.js";', ""];
    const dts = ['import type { LiteIcon } from "./create-icon.js";', ""];
    for (const icon of manifest) {
      const svg = fs.readFileSync(path.join(root, "icons", style, `${icon.slug}.svg`), "utf8");
      const body = svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
      const name = `${componentBase(icon.slug)}Icon`;
      names[style].push(name);
      lines.push(`/** ${icon.name} (${style}) */`);
      lines.push(`export const ${name} = /*#__PURE__*/ createIcon("${name}", ${JSON.stringify(parseBody(body))});`);
      dts.push(`/** ${icon.name} (${style}) — https://liteicons.vercel.app/icons/${icon.slug} */`);
      dts.push(`export declare const ${name}: LiteIcon;`);
    }
    const esm = lines.join("\n") + "\n";
    fs.writeFileSync(path.join(outDir, `${style}.js`), esm);
    fs.writeFileSync(path.join(outDir, `${style}.cjs`), toCjs(esm));
    fs.writeFileSync(path.join(outDir, `${style}.d.ts`), dts.join("\n") + "\n");
    fs.writeFileSync(path.join(outDir, `${style}.d.cts`), dts.join("\n").replace('"./create-icon.js"', '"./create-icon.cjs"') + "\n");
  }

  // Metadata
  const meta = manifest.map((icon) => {
    const base = componentBase(icon.slug);
    return {
      name: icon.name,
      slug: icon.slug,
      category: icon.category,
      tags: tags[icon.slug] ?? [],
      components: { stroke: `${base}Icon`, solid: `${base}SolidIcon`, twotone: `${base}TwotoneIcon` },
    };
  });
  fs.writeFileSync(path.join(outDir, "icons.json"), JSON.stringify(meta));

  // Root entry: Stroke as XIcon, the others as XSolidIcon / XTwotoneIcon.
  const esmIndex = ['export { createIcon } from "./create-icon.js";'];
  const cjsIndex = ['"use strict";', 'exports.createIcon = require("./create-icon.cjs").createIcon;'];
  const dtsIndex = ['export { createIcon } from "./create-icon.js";', 'export type { LiteIcon, LiteIconProps, IconNode } from "./create-icon.js";'];
  for (const style of STYLES) {
    const pairs = names[style].map((n) => [n, n.replace(/Icon$/, `${SUFFIX[style]}Icon`)]);
    esmIndex.push(`export { ${pairs.map(([a, b]) => (a === b ? a : `${a} as ${b}`)).join(", ")} } from "./${style}.js";`);
    dtsIndex.push(`export { ${pairs.map(([a, b]) => (a === b ? a : `${a} as ${b}`)).join(", ")} } from "./${style}.js";`);
    cjsIndex.push(`const ${style} = require("./${style}.cjs");`);
    for (const [a, b] of pairs) cjsIndex.push(`exports.${b} = ${style}.${a};`);
  }
  fs.writeFileSync(path.join(outDir, "index.js"), esmIndex.join("\n") + "\n");
  fs.writeFileSync(path.join(outDir, "index.cjs"), cjsIndex.join("\n") + "\n");
  fs.writeFileSync(path.join(outDir, "index.d.ts"), dtsIndex.join("\n") + "\n");
  fs.writeFileSync(path.join(outDir, "index.d.cts"), dtsIndex.join("\n").replace(/"\.\/(\w[\w-]*)\.js"/g, '"./$1.cjs"') + "\n");

  // License travels with the package.
  fs.copyFileSync(path.join(root, "LICENSE"), path.join(outDir, "..", "LICENSE"));
  return { icons: manifest.length, exports: names.stroke.length * 3 };
}

if (require.main === module) {
  const r = buildPackage();
  console.log(`lite-icons: ${r.icons} icons, ${r.exports} components`);
}
