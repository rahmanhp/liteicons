/**
 * Builds the npm packages from icons/ (the framework packages are in build-frameworks.ts):
 *
 *   @liteds/icons (packages/icons/dist)            plain JavaScript, any framework
 *     heartStrokeIcon, heartSolidIcon, heartTwotoneIcon … SVG data, plus toSvg() and createSvgElement()
 *     @liteds/icons/stroke | /solid | /twotone             one style per entry, same names (heartIcon …)
 *   @liteds/icons-react (packages/icons-react/dist) React components
 *     HeartStrokeIcon, HeartSolidIcon, HeartTwotoneIcon …, createIcon
 *     @liteds/icons-react/stroke | /solid | /twotone
 *
 * Both also ship icons.json (name, slug, category, tags, export names). Every module is generated as ESM (.js)
 * and CommonJS (.cjs) with TypeScript declarations. Run `npm run package:build`; `npm run package:pack` shows
 * what would be published.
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

const SUFFIX: Record<Style, string> = { stroke: "Stroke", solid: "Solid", twotone: "Twotone" };

const CREATE_ICON_ESM = `import { createElement, forwardRef, useId } from "react";

const SVG_NS = "http://www.w3.org/2000/svg";

function render(nodes, prefix, key, secondary) {
  return nodes.map((node, i) => {
    const [tag, attrs, children] = node;
    const props = { key: key + i };
    for (const name in attrs) {
      let value = attrs[name];
      // Twotone: the second tone takes secondaryColor in place of the 20% opacity.
      if (name === "opacity" && value === ".2" && secondary) {
        props.fill = secondary;
        continue;
      }
      // Masks get ids unique to this rendered icon, so several icons can share a page.
      if (name === "id") value = prefix + value;
      else if (typeof value === "string" && value.startsWith("url(#")) value = "url(#" + prefix + value.slice(5);
      props[name] = value;
    }
    return createElement(tag, props, children ? render(children, prefix, key + i + "-", secondary) : undefined);
  });
}

/**
 * Creates a Lite Icons React component from parsed SVG nodes.
 * Props: size (default 24), color (default "currentColor"), secondaryColor (Twotone: the second tone, otherwise the
 * color at 20% opacity), title (makes the icon an accessible image), plus any SVG attribute.
 */
export function createIcon(displayName, nodes) {
  const Icon = forwardRef(function LiteIcon({ size = 24, color = "currentColor", secondaryColor, title, children, ...rest }, ref) {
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
      render(nodes, prefix, "", secondaryColor),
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
  /** Twotone only: the color of the second tone. Default: the icon color at 20% opacity. */
  secondaryColor?: string;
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

export function buildReact(outDir = path.join(root, "packages/icons-react/dist")) {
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
      components: { stroke: `${base}StrokeIcon`, solid: `${base}SolidIcon`, twotone: `${base}TwotoneIcon` },
    };
  });
  fs.writeFileSync(path.join(outDir, "icons.json"), JSON.stringify(meta));

  // Root entry: every style says its name (XStrokeIcon, XSolidIcon, XTwotoneIcon).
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
  // Plain SVG files next to dist (`@liteds/icons/stroke/heart.svg`), for the CDN and for bundlers that import files.
  for (const style of STYLES) {
    const svgDir = path.join(outDir, "..", style);
    fs.rmSync(svgDir, { recursive: true, force: true });
    fs.mkdirSync(svgDir, { recursive: true });
    for (const icon of manifest) {
      fs.copyFileSync(path.join(root, "icons", style, `${icon.slug}.svg`), path.join(svgDir, `${icon.slug}.svg`));
    }
  }
  return { icons: manifest.length, exports: names.stroke.length * 3 };
}

const HELPERS_ESM = `const SVG_NS = "http://www.w3.org/2000/svg";
let counter = 0;

const escape = (value) => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/**
 * Returns the icon as SVG markup.
 * Options: size (default 24), color (default "currentColor"), secondaryColor (Twotone: the color of the second
 * tone, which is otherwise the icon color at 20% opacity), title (accessible name), className.
 * Mask ids are made unique per call, so the same icon can be used many times on a page.
 */
export function toSvg(icon, options = {}) {
  const { size = 24, color = "currentColor", secondaryColor, title, className } = options;
  const prefix = "li" + (++counter).toString(36) + "-";
  let body = icon.replace(/id="([^"]+)"/g, 'id="' + prefix + '$1"').replace(/url\\(#/g, "url(#" + prefix);
  if (secondaryColor) body = body.replace(/ opacity="\\.2"/g, ' fill="' + escape(secondaryColor) + '"');
  const attrs = ['xmlns="' + SVG_NS + '"', 'width="' + escape(size) + '"', 'height="' + escape(size) + '"', 'viewBox="0 0 24 24"', 'fill="' + escape(color) + '"'];
  if (className) attrs.push('class="' + escape(className) + '"');
  attrs.push(title ? 'role="img"' : 'aria-hidden="true"', 'focusable="false"');
  return "<svg " + attrs.join(" ") + ">" + (title ? "<title>" + escape(title) + "</title>" : "") + body + "</svg>";
}

/** Returns the icon as an SVG element (browser only). Same options as toSvg. */
export function createSvgElement(icon, options = {}) {
  const template = document.createElement("template");
  template.innerHTML = toSvg(icon, options);
  return template.content.firstElementChild;
}
`;

const HELPERS_DTS = `export interface ToSvgOptions {
  /** Width and height. Default 24. */
  size?: number | string;
  /** Icon color. Default "currentColor", so it follows the text color. */
  color?: string;
  /** Twotone only: the color of the second tone. Default: the icon color at 20% opacity. */
  secondaryColor?: string;
  /** Accessible name. Without it the icon is decorative (aria-hidden). */
  title?: string;
  /** Added as the class attribute. */
  className?: string;
}

/** SVG data for one icon in one style (the inside of a 24 × 24 svg). */
export type LiteIconData = string;

export declare function toSvg(icon: LiteIconData, options?: ToSvgOptions): string;
export declare function createSvgElement(icon: LiteIconData, options?: ToSvgOptions): SVGSVGElement;
`;

export function coreName(slug: string) {
  const camel = slug.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());
  return /^\d/.test(camel) ? `icon${camel}` : camel;
}

export function buildCore(outDir = path.join(root, "packages/icons/dist")) {
  const manifest: Meta[] = JSON.parse(fs.readFileSync(path.join(root, "icons/manifest.json"), "utf8"));
  const tags: Record<string, string[]> = JSON.parse(fs.readFileSync(path.join(root, "icons/tags.json"), "utf8"));
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  fs.writeFileSync(path.join(outDir, "helpers.js"), HELPERS_ESM);
  fs.writeFileSync(
    path.join(outDir, "helpers.cjs"),
    `"use strict";\n${HELPERS_ESM.replace(/^export function (\w+)/gm, "function $1")}\nexports.toSvg = toSvg;\nexports.createSvgElement = createSvgElement;\n`,
  );
  fs.writeFileSync(path.join(outDir, "helpers.d.ts"), HELPERS_DTS);
  fs.writeFileSync(path.join(outDir, "helpers.d.cts"), HELPERS_DTS);

  const names: Record<Style, string[]> = { stroke: [], solid: [], twotone: [] };
  for (const style of STYLES) {
    const esm: string[] = [];
    const dts = ['import type { LiteIconData } from "./helpers.js";', ""];
    for (const icon of manifest) {
      const svg = fs.readFileSync(path.join(root, "icons", style, `${icon.slug}.svg`), "utf8");
      const body = svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
      const name = `${coreName(icon.slug)}Icon`;
      names[style].push(name);
      esm.push(`/** ${icon.name} (${style}) */`, `export const ${name} = ${JSON.stringify(body)};`);
      dts.push(`/** ${icon.name} (${style}) — https://liteicons.vercel.app/icons/${icon.slug} */`, `export declare const ${name}: LiteIconData;`);
    }
    const code = esm.join("\n") + "\n";
    fs.writeFileSync(path.join(outDir, `${style}.js`), code);
    fs.writeFileSync(path.join(outDir, `${style}.cjs`), '"use strict";\n' + code.replace(/^export const (\w+) = /gm, "exports.$1 = "));
    fs.writeFileSync(path.join(outDir, `${style}.d.ts`), dts.join("\n") + "\n");
    fs.writeFileSync(path.join(outDir, `${style}.d.cts`), dts.join("\n").replace('"./helpers.js"', '"./helpers.cjs"') + "\n");
  }

  const meta = manifest.map((icon) => {
    const base = coreName(icon.slug);
    return {
      name: icon.name,
      slug: icon.slug,
      category: icon.category,
      tags: tags[icon.slug] ?? [],
      exports: { stroke: `${base}StrokeIcon`, solid: `${base}SolidIcon`, twotone: `${base}TwotoneIcon` },
    };
  });
  fs.writeFileSync(path.join(outDir, "icons.json"), JSON.stringify(meta));

  const esmIndex = ['export { toSvg, createSvgElement } from "./helpers.js";'];
  const cjsIndex = ['"use strict";', 'const helpers = require("./helpers.cjs");', "exports.toSvg = helpers.toSvg;", "exports.createSvgElement = helpers.createSvgElement;"];
  const dtsIndex = ['export { toSvg, createSvgElement } from "./helpers.js";', 'export type { ToSvgOptions, LiteIconData } from "./helpers.js";'];
  for (const style of STYLES) {
    const pairs = names[style].map((n) => [n, n.replace(/Icon$/, `${SUFFIX[style]}Icon`)]);
    const list = pairs.map(([a, b]) => (a === b ? a : `${a} as ${b}`)).join(", ");
    esmIndex.push(`export { ${list} } from "./${style}.js";`);
    dtsIndex.push(`export { ${list} } from "./${style}.js";`);
    cjsIndex.push(`const ${style} = require("./${style}.cjs");`);
    for (const [a, b] of pairs) cjsIndex.push(`exports.${b} = ${style}.${a};`);
  }
  fs.writeFileSync(path.join(outDir, "index.js"), esmIndex.join("\n") + "\n");
  fs.writeFileSync(path.join(outDir, "index.cjs"), cjsIndex.join("\n") + "\n");
  fs.writeFileSync(path.join(outDir, "index.d.ts"), dtsIndex.join("\n") + "\n");
  fs.writeFileSync(path.join(outDir, "index.d.cts"), dtsIndex.join("\n").replace(/"\.\/(\w[\w-]*)\.js"/g, '"./$1.cjs"') + "\n");
  fs.copyFileSync(path.join(root, "LICENSE"), path.join(outDir, "..", "LICENSE"));
  // Plain SVG files next to dist (`@liteds/icons/stroke/heart.svg`), for the CDN and for bundlers that import files.
  for (const style of STYLES) {
    const svgDir = path.join(outDir, "..", style);
    fs.rmSync(svgDir, { recursive: true, force: true });
    fs.mkdirSync(svgDir, { recursive: true });
    for (const icon of manifest) {
      fs.copyFileSync(path.join(root, "icons", style, `${icon.slug}.svg`), path.join(svgDir, `${icon.slug}.svg`));
    }
  }
  return { icons: manifest.length, exports: names.stroke.length * 3 };
}

if (require.main === module) {
  const core = buildCore();
  const react = buildReact();
  console.log(`@liteds/icons: ${core.icons} icons, ${core.exports} exports`);
  console.log(`@liteds/icons-react: ${react.icons} icons, ${react.exports} components`);
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { FRAMEWORKS } = require("./build-frameworks") as typeof import("./build-frameworks");
  for (const [name, build] of Object.entries(FRAMEWORKS)) {
    const r = build();
    console.log(`lite-icons-${name}: ${r.icons} icons, ${r.exports} exports`);
  }
}
