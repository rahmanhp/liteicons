/**
 * Builds the framework packages from icons/ (the core and React packages are in build-package.ts):
 *
 *   @liteds/icons-vue           Vue 3 components (render functions)          HeartIcon, HeartSolidIcon, HeartTwotoneIcon
 *   @liteds/icons-react-native  React Native components (react-native-svg)   HeartIcon, HeartSolidIcon, HeartTwotoneIcon
 *   @liteds/icons-svelte        Svelte components (.svelte, Svelte 3–5)       HeartIcon, HeartSolidIcon, HeartTwotoneIcon
 *   @liteds/icons-astro         Astro components (.astro)                     HeartIcon, HeartSolidIcon, HeartTwotoneIcon
 *   @liteds/icons-angular       <lite-icon> standalone component + icon data  LiteIconComponent, heartIcon, heartSolidIcon …
 *
 * Every package has per-style entries (/stroke, /solid, /twotone, same names without the style suffix), icons.json
 * and TypeScript declarations. Run `npm run package:build`.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { componentBase, coreName, parseBody } from "./build-package";

const root = path.resolve(__dirname, "..");
const STYLES = ["stroke", "solid", "twotone"] as const;
type Style = (typeof STYLES)[number];
const SUFFIX: Record<Style, string> = { stroke: "Stroke", solid: "Solid", twotone: "Twotone" };
const LABEL: Record<Style, string> = { stroke: "Stroke", solid: "Solid", twotone: "Twotone" };
type Meta = { name: string; slug: string; category: string };

function loadIcons() {
  const manifest: Meta[] = JSON.parse(fs.readFileSync(path.join(root, "icons/manifest.json"), "utf8"));
  const tags: Record<string, string[]> = JSON.parse(fs.readFileSync(path.join(root, "icons/tags.json"), "utf8"));
  const body = (style: Style, slug: string) =>
    fs
      .readFileSync(path.join(root, "icons", style, `${slug}.svg`), "utf8")
      .replace(/^<svg[^>]*>/, "")
      .replace(/<\/svg>\s*$/, "");
  return { manifest, tags, body };
}

function fresh(outDir: string) {
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
  fs.copyFileSync(path.join(root, "LICENSE"), path.join(outDir, "..", "LICENSE"));
}

const write = (file: string, text: string) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
};

/** icons.json with the export names for each style. */
function writeMeta(outDir: string, names: (slug: string) => Record<Style, string>) {
  const { manifest, tags } = loadIcons();
  const meta = manifest.map((icon) => ({ name: icon.name, slug: icon.slug, category: icon.category, tags: tags[icon.slug] ?? [], components: names(icon.slug) }));
  write(path.join(outDir, "icons.json"), JSON.stringify(meta));
}

const componentNames = (slug: string) => {
  const base = componentBase(slug);
  return { stroke: `${base}StrokeIcon`, solid: `${base}SolidIcon`, twotone: `${base}TwotoneIcon` };
};

/** Root index lines re-exporting each style's names with the style suffix. */
function rootExports(names: Record<Style, string[]>, from: (style: Style) => string) {
  return STYLES.map((style) => {
    const list = names[style].map((n) => {
      const out = n.replace(/Icon$/, `${SUFFIX[style]}Icon`);
      return n === out ? n : `${n} as ${out}`;
    });
    return `export { ${list.join(", ")} } from "${from(style)}";`;
  });
}

/* ------------------------------------------------------------------ JS component packages (Vue, React Native) */

type JsSpec = {
  /** create-icon.js (ESM); must `export function createIcon(name, nodes)`. */
  createEsm: string;
  /** create-icon.cjs */
  createCjs: string;
  /** create-icon.d.ts; must export `LiteIcon`. */
  createDts: string;
  /** Converts parsed nodes to the attribute naming this framework wants. */
  nodes?: (nodes: ReturnType<typeof parseBody>) => unknown;
};

function buildJsComponents(outDir: string, spec: JsSpec) {
  const { manifest, body } = loadIcons();
  fresh(outDir);
  write(path.join(outDir, "create-icon.js"), spec.createEsm);
  write(path.join(outDir, "create-icon.cjs"), spec.createCjs);
  write(path.join(outDir, "create-icon.d.ts"), spec.createDts);
  write(path.join(outDir, "create-icon.d.cts"), spec.createDts);
  const names: Record<Style, string[]> = { stroke: [], solid: [], twotone: [] };
  for (const style of STYLES) {
    const esm = ['import { createIcon } from "./create-icon.js";', ""];
    const cjs = ['"use strict";', 'const { createIcon } = require("./create-icon.cjs");', ""];
    const dts = ['import type { LiteIcon } from "./create-icon.js";', ""];
    for (const icon of manifest) {
      const name = `${componentBase(icon.slug)}Icon`;
      names[style].push(name);
      const parsed = parseBody(body(style, icon.slug));
      const data = JSON.stringify(spec.nodes ? spec.nodes(parsed) : parsed);
      esm.push(`/** ${icon.name} (${LABEL[style]}) */`, `export const ${name} = /*#__PURE__*/ createIcon("${name}", ${data});`);
      cjs.push(`exports.${name} = createIcon("${name}", ${data});`);
      dts.push(`/** ${icon.name} (${LABEL[style]}) — https://liteicons.vercel.app/icons/${icon.slug} */`, `export declare const ${name}: LiteIcon;`);
    }
    write(path.join(outDir, `${style}.js`), esm.join("\n") + "\n");
    write(path.join(outDir, `${style}.cjs`), cjs.join("\n") + "\n");
    write(path.join(outDir, `${style}.d.ts`), dts.join("\n") + "\n");
    write(path.join(outDir, `${style}.d.cts`), dts.join("\n").replace('"./create-icon.js"', '"./create-icon.cjs"') + "\n");
  }
  const esmIndex = ['export { createIcon } from "./create-icon.js";', ...rootExports(names, (s) => `./${s}.js`)];
  const dtsIndex = ['export * from "./create-icon.js";', ...rootExports(names, (s) => `./${s}.js`)];
  const cjsIndex = ['"use strict";', 'exports.createIcon = require("./create-icon.cjs").createIcon;'];
  for (const style of STYLES) {
    cjsIndex.push(`const ${style} = require("./${style}.cjs");`);
    for (const n of names[style]) cjsIndex.push(`exports.${n.replace(/Icon$/, `${SUFFIX[style]}Icon`)} = ${style}.${n};`);
  }
  write(path.join(outDir, "index.js"), esmIndex.join("\n") + "\n");
  write(path.join(outDir, "index.cjs"), cjsIndex.join("\n") + "\n");
  write(path.join(outDir, "index.d.ts"), dtsIndex.join("\n") + "\n");
  write(path.join(outDir, "index.d.cts"), dtsIndex.join("\n").replace(/"\.\/([\w-]+)\.js"/g, '"./$1.cjs"') + "\n");
  writeMeta(outDir, componentNames);
  return { icons: manifest.length, exports: manifest.length * 3 };
}

/* ------------------------------------------------------------------ Vue */

const VUE_CREATE = `import * as Vue from "vue";

const { defineComponent, h } = Vue;
const SVG_NS = "http://www.w3.org/2000/svg";
let counter = 0;

function render(nodes, prefix, secondary) {
  return nodes.map(([tag, attrs, children]) => {
    const props = {};
    for (const name in attrs) {
      let value = attrs[name];
      // Twotone: the second tone takes secondaryColor in place of the 20% opacity.
      if (name === "opacity" && value === ".2" && secondary) {
        props.fill = secondary;
        continue;
      }
      // Masks get ids unique to this rendered icon, so several icons can share a page.
      if (name === "id") value = prefix + value;
      else if (value.startsWith("url(#")) value = "url(#" + prefix + value.slice(5);
      props[name] = value;
    }
    return h(tag, props, children ? render(children, prefix, secondary) : undefined);
  });
}

/**
 * Creates a Lite Icons Vue component from parsed SVG nodes.
 * Props: size (default 24), color (default "currentColor"), secondaryColor (Twotone: the second tone, otherwise the
 * color at 20% opacity), title (makes the icon an accessible image). Other attributes (class, style, aria-*, listeners) pass through to the <svg>.
 */
export function createIcon(name, nodes) {
  return defineComponent({
    name,
    props: {
      size: { type: [Number, String], default: 24 },
      color: { type: String, default: "currentColor" },
      secondaryColor: { type: String, default: undefined },
      title: { type: String, default: undefined },
    },
    setup(props, { slots }) {
      // useId (Vue 3.5+) keeps ids stable between server rendering and hydration.
      const id = typeof Vue.useId === "function" ? Vue.useId() : String(++counter);
      const prefix = "li" + String(id).replace(/[^a-zA-Z0-9_-]/g, "") + "-";
      return () =>
        h(
          "svg",
          {
            xmlns: SVG_NS,
            width: props.size,
            height: props.size,
            viewBox: "0 0 24 24",
            fill: props.color,
            role: props.title ? "img" : undefined,
            "aria-hidden": props.title ? undefined : "true",
            focusable: "false",
          },
          [props.title ? h("title", null, props.title) : null, ...render(nodes, prefix, props.secondaryColor), slots.default ? slots.default() : null],
        );
    },
  });
}
`;

const VUE_DTS = `import type { DefineComponent } from "vue";

export interface LiteIconProps {
  /** Width and height. Default 24. */
  size?: number | string;
  /** Icon color. Default "currentColor", so it follows the text color. */
  color?: string;
  /** Twotone only: the color of the second tone. Default: the icon color at 20% opacity. */
  secondaryColor?: string;
  /** Accessible name. Without it the icon is decorative (aria-hidden). */
  title?: string;
}

export type LiteIcon = DefineComponent<LiteIconProps>;

export type IconNode = [tag: string, attrs: Record<string, string>, children?: IconNode[]];

export declare function createIcon(name: string, nodes: IconNode[]): LiteIcon;
`;

/** Vue sets attributes by name, so fill-rule / clip-rule keep their SVG spelling. */
function kebabNodes(nodes: ReturnType<typeof parseBody>): unknown {
  const back: Record<string, string> = { fillRule: "fill-rule", clipRule: "clip-rule" };
  return nodes.map(([tag, attrs, children]) => {
    const out: Record<string, string> = {};
    for (const k in attrs) out[back[k] ?? k] = attrs[k];
    return children ? [tag, out, kebabNodes(children)] : [tag, out];
  });
}

export function buildVue(outDir = path.join(root, "packages/icons-vue/dist")) {
  const cjs =
    '"use strict";\n' +
    VUE_CREATE.replace('import * as Vue from "vue";', 'const Vue = require("vue");').replace(/^export function createIcon/m, "function createIcon") +
    "exports.createIcon = createIcon;\n";
  return buildJsComponents(outDir, { createEsm: VUE_CREATE, createCjs: cjs, createDts: VUE_DTS, nodes: kebabNodes });
}

/* ------------------------------------------------------------------ React Native */

const RN_CREATE = `import { createElement, forwardRef, useId } from "react";
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Line, Mask, Path, Polygon, Polyline, Rect } from "react-native-svg";

const TAGS = { circle: Circle, clipPath: ClipPath, defs: Defs, ellipse: Ellipse, g: G, line: Line, mask: Mask, path: Path, polygon: Polygon, polyline: Polyline, rect: Rect };

function render(nodes, prefix, key, secondary) {
  return nodes.map(([tag, attrs, children], i) => {
    const props = { key: key + i };
    for (const name in attrs) {
      let value = attrs[name];
      // Twotone: the second tone takes secondaryColor in place of the 20% opacity.
      if (name === "opacity" && value === ".2" && secondary) {
        props.fill = secondary;
        continue;
      }
      // Masks get ids unique to this rendered icon, so several icons can share a screen.
      if (name === "id") value = prefix + value;
      else if (value.startsWith("url(#")) value = "url(#" + prefix + value.slice(5);
      props[name] = value;
    }
    return createElement(TAGS[tag] || G, props, children ? render(children, prefix, key + i + "-", secondary) : undefined);
  });
}

/**
 * Creates a Lite Icons React Native component from parsed SVG nodes.
 * Props: size (default 24), color (default "currentColor"), secondaryColor (Twotone: the second tone, otherwise the
 * color at 20% opacity), title (accessible label), plus any react-native-svg Svg prop.
 */
export function createIcon(displayName, nodes) {
  const Icon = forwardRef(function LiteIcon({ size = 24, color = "currentColor", secondaryColor, title, children, ...rest }, ref) {
    const prefix = "li" + useId().replace(/[^a-zA-Z0-9_-]/g, "") + "-";
    return createElement(
      Svg,
      {
        ref,
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: color,
        accessible: !!title,
        accessibilityRole: title ? "image" : undefined,
        accessibilityLabel: title,
        ...rest,
      },
      render(nodes, prefix, "", secondaryColor),
      children,
    );
  });
  Icon.displayName = displayName;
  return Icon;
}
`;

const RN_DTS = `import type { ForwardRefExoticComponent, RefAttributes } from "react";
import type { SvgProps } from "react-native-svg";

export interface LiteIconProps extends Omit<SvgProps, "color"> {
  /** Width and height. Default 24. */
  size?: number | string;
  /** Icon color. Default "currentColor". */
  color?: string;
  /** Twotone only: the color of the second tone. Default: the icon color at 20% opacity. */
  secondaryColor?: string;
  /** Accessible label read by screen readers. Without it the icon is decorative. */
  title?: string;
}

export type LiteIcon = ForwardRefExoticComponent<LiteIconProps & RefAttributes<unknown>>;

export type IconNode = [tag: string, attrs: Record<string, string>, children?: IconNode[]];

export declare function createIcon(displayName: string, nodes: IconNode[]): LiteIcon;
`;

export function buildReactNative(outDir = path.join(root, "packages/icons-react-native/dist")) {
  const cjs =
    '"use strict";\n' +
    RN_CREATE.replace('import { createElement, forwardRef, useId } from "react";', 'const { createElement, forwardRef, useId } = require("react");')
      .replace(
        'import Svg, { Circle, ClipPath, Defs, Ellipse, G, Line, Mask, Path, Polygon, Polyline, Rect } from "react-native-svg";',
        'const RNSvg = require("react-native-svg");\nconst Svg = RNSvg.default || RNSvg.Svg;\nconst { Circle, ClipPath, Defs, Ellipse, G, Line, Mask, Path, Polygon, Polyline, Rect } = RNSvg;',
      )
      .replace(/^export function createIcon/m, "function createIcon") +
    "exports.createIcon = createIcon;\n";
  return buildJsComponents(outDir, { createEsm: RN_CREATE, createCjs: cjs, createDts: RN_DTS });
}

/* ------------------------------------------------------------------ Svelte */

const SVELTE_ICON = `<script context="module">
  let counter = 0;
</script>

<script>
  /** Width and height. Default 24. */
  export let size = 24;
  /** Icon color. Default "currentColor", so it follows the text color. */
  export let color = "currentColor";
  /** Twotone only: the color of the second tone. Default: the icon color at 20% opacity. */
  export let secondaryColor = undefined;
  /** Accessible name. Without it the icon is decorative (aria-hidden). */
  export let title = undefined;
  /** SVG data for the icon (set by each icon component). */
  export let body = "";
  // Masks get ids unique to this rendered icon, so several icons can share a page.
  const prefix = "li" + (++counter).toString(36) + "-";
  const escape = (value) => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  $: ids = body.replace(/id="([^"]+)"/g, 'id="' + prefix + '$1"').replace(/url\\(#/g, "url(#" + prefix);
  // Twotone: the second tone takes secondaryColor in place of the 20% opacity.
  $: html = secondaryColor ? ids.replace(/ opacity="\\.2"/g, ' fill="' + escape(secondaryColor) + '"') : ids;
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill={color}
  role={title ? "img" : undefined}
  aria-hidden={title ? undefined : "true"}
  focusable="false"
  {...$$restProps}
>{#if title}<title>{title}</title>{/if}{@html html}<slot /></svg>
`;

const SVELTE_DTS = `import type { SvelteComponent } from "svelte";

export interface LiteIconProps {
  /** Width and height. Default 24. */
  size?: number | string;
  /** Icon color. Default "currentColor", so it follows the text color. */
  color?: string;
  /** Twotone only: the color of the second tone. Default: the icon color at 20% opacity. */
  secondaryColor?: string;
  /** Accessible name. Without it the icon is decorative (aria-hidden). */
  title?: string;
  /** Any other SVG attribute (class, style, aria-*). */
  [attribute: string]: unknown;
}

export declare class LiteIcon extends SvelteComponent<LiteIconProps> {}
`;

export function buildSvelte(outDir = path.join(root, "packages/icons-svelte/dist")) {
  const { manifest, body } = loadIcons();
  fresh(outDir);
  write(path.join(outDir, "Icon.svelte"), SVELTE_ICON);
  write(path.join(outDir, "types.d.ts"), SVELTE_DTS);
  const names: Record<Style, string[]> = { stroke: [], solid: [], twotone: [] };
  for (const style of STYLES) {
    const esm: string[] = [];
    const dts = ['import type { LiteIcon } from "./types.js";', ""];
    for (const icon of manifest) {
      const name = `${componentBase(icon.slug)}Icon`;
      names[style].push(name);
      write(
        path.join(outDir, style, `${name}.svelte`),
        `<!-- ${icon.name} (${LABEL[style]}) — https://liteicons.vercel.app/icons/${icon.slug} -->\n<script>\n  import Icon from "../Icon.svelte";\n</script>\n\n<Icon {...$$props} body={${JSON.stringify(body(style, icon.slug))}}><slot /></Icon>\n`,
      );
      esm.push(`export { default as ${name} } from "./${style}/${name}.svelte";`);
      dts.push(`/** ${icon.name} (${LABEL[style]}) */`, `export declare const ${name}: typeof LiteIcon;`);
    }
    write(path.join(outDir, `${style}.js`), esm.join("\n") + "\n");
    write(path.join(outDir, `${style}.d.ts`), dts.join("\n") + "\n");
  }
  write(path.join(outDir, "index.js"), ['export { default as Icon } from "./Icon.svelte";', ...rootExports(names, (s) => `./${s}.js`)].join("\n") + "\n");
  write(
    path.join(outDir, "index.d.ts"),
    ['import type { LiteIcon } from "./types.js";', 'export type { LiteIcon, LiteIconProps } from "./types.js";', "/** Low-level icon: pass the SVG data as body. */", "export declare const Icon: typeof LiteIcon;", ...rootExports(names, (s) => `./${s}.js`)].join("\n") + "\n",
  );
  writeMeta(outDir, componentNames);
  return { icons: manifest.length, exports: manifest.length * 3 };
}

/* ------------------------------------------------------------------ Astro */

const ASTRO_ICON = `---
/**
 * Lite Icons for Astro. Props: size (default 24), color (default "currentColor"), secondaryColor (Twotone: the second
 * tone, otherwise the color at 20% opacity), title (accessible name), plus any SVG attribute. Icons render to plain SVG on the server: no client JavaScript.
 */
interface Props {
  size?: number | string;
  color?: string;
  secondaryColor?: string;
  title?: string;
  /** SVG data for the icon (set by each icon component). */
  body: string;
  [attribute: string]: unknown;
}
const { size = 24, color = "currentColor", secondaryColor, title, body, ...rest } = Astro.props;
// Masks get ids unique to this rendered icon, so several icons can share a page.
const prefix = "li" + Math.random().toString(36).slice(2, 8) + "-";
const escape = (value: unknown) => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const ids = body.replace(/id="([^"]+)"/g, 'id="' + prefix + '$1"').replace(/url\\(#/g, "url(#" + prefix);
// Twotone: the second tone takes secondaryColor in place of the 20% opacity.
const html = secondaryColor ? ids.replace(/ opacity="\\.2"/g, ' fill="' + escape(secondaryColor) + '"') : ids;
---

<svg
  xmlns="http://www.w3.org/2000/svg"
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill={color}
  role={title ? "img" : undefined}
  aria-hidden={title ? undefined : "true"}
  focusable="false"
  {...rest}
>{title && <title>{title}</title>}<Fragment set:html={html} /><slot /></svg>
`;

const ASTRO_DTS = `export interface LiteIconProps {
  /** Width and height. Default 24. */
  size?: number | string;
  /** Icon color. Default "currentColor", so it follows the text color. */
  color?: string;
  /** Twotone only: the color of the second tone. Default: the icon color at 20% opacity. */
  secondaryColor?: string;
  /** Accessible name. Without it the icon is decorative (aria-hidden). */
  title?: string;
  /** Any other SVG attribute (class, style, aria-*). */
  [attribute: string]: unknown;
}

/** An Astro component that renders one Lite Icon. */
export type LiteIcon = (props: LiteIconProps) => unknown;
`;

export function buildAstro(outDir = path.join(root, "packages/icons-astro/dist")) {
  const { manifest, body } = loadIcons();
  fresh(outDir);
  write(path.join(outDir, "Icon.astro"), ASTRO_ICON);
  write(path.join(outDir, "types.d.ts"), ASTRO_DTS);
  const names: Record<Style, string[]> = { stroke: [], solid: [], twotone: [] };
  for (const style of STYLES) {
    const esm: string[] = [];
    const dts = ['import type { LiteIcon } from "./types.js";', ""];
    for (const icon of manifest) {
      const name = `${componentBase(icon.slug)}Icon`;
      names[style].push(name);
      write(
        path.join(outDir, style, `${name}.astro`),
        `---\n// ${icon.name} (${LABEL[style]}) — https://liteicons.vercel.app/icons/${icon.slug}\nimport Icon from "../Icon.astro";\nconst body = ${JSON.stringify(body(style, icon.slug))};\n---\n\n<Icon {...Astro.props} body={body}><slot /></Icon>\n`,
      );
      esm.push(`export { default as ${name} } from "./${style}/${name}.astro";`);
      dts.push(`/** ${icon.name} (${LABEL[style]}) */`, `export declare const ${name}: LiteIcon;`);
    }
    write(path.join(outDir, `${style}.js`), esm.join("\n") + "\n");
    write(path.join(outDir, `${style}.d.ts`), dts.join("\n") + "\n");
  }
  write(path.join(outDir, "index.js"), rootExports(names, (s) => `./${s}.js`).join("\n") + "\n");
  write(path.join(outDir, "index.d.ts"), ['export type { LiteIcon, LiteIconProps } from "./types.js";', ...rootExports(names, (s) => `./${s}.js`)].join("\n") + "\n");
  writeMeta(outDir, componentNames);
  return { icons: manifest.length, exports: manifest.length * 3 };
}

/* ------------------------------------------------------------------ Angular */

const ANGULAR_COMPONENT = `import { ChangeDetectionStrategy, Component, ElementRef, Input, OnChanges, Renderer2 } from "@angular/core";

const SVG_NS = "http://www.w3.org/2000/svg";
let counter = 0;

const escape = (value: unknown) => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/**
 * Renders one Lite Icon: <lite-icon [icon]="heartIcon" [size]="24" color="currentColor" title="Favorite" />.
 * Twotone icons also take secondaryColor for their second tone. Without a title the icon is decorative (aria-hidden).
 */
@Component({
  selector: "lite-icon",
  standalone: true,
  template: "",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: "display: inline-flex; line-height: 0" },
})
export class LiteIconComponent implements OnChanges {
  /** SVG data, e.g. heartIcon from @liteds/icons-angular. */
  @Input({ required: true }) icon!: string;
  /** Width and height. Default 24. */
  @Input() size: number | string = 24;
  /** Icon color. Default "currentColor", so it follows the text color. */
  @Input() color = "currentColor";
  /** Twotone only: the color of the second tone. Default: the icon color at 20% opacity. */
  @Input() secondaryColor?: string;
  /** Accessible name. Without it the icon is decorative (aria-hidden). */
  @Input() title?: string;

  // Masks get ids unique to this rendered icon, so several icons can share a page.
  private readonly prefix = "li" + (++counter).toString(36) + "-";

  constructor(
    private readonly el: ElementRef<HTMLElement>,
    private readonly renderer: Renderer2,
  ) {}

  ngOnChanges(): void {
    let body = (this.icon || "").replace(/id="([^"]+)"/g, 'id="' + this.prefix + '$1"').replace(/url\\(#/g, "url(#" + this.prefix);
    // Twotone: the second tone takes secondaryColor in place of the 20% opacity.
    if (this.secondaryColor) body = body.replace(/ opacity="\\.2"/g, ' fill="' + escape(this.secondaryColor) + '"');
    const a11y = this.title ? 'role="img"' : 'aria-hidden="true"';
    const svg =
      '<svg xmlns="' + SVG_NS + '" width="' + escape(this.size) + '" height="' + escape(this.size) + '" viewBox="0 0 24 24" fill="' + escape(this.color) + '" ' + a11y + ' focusable="false">' +
      (this.title ? "<title>" + escape(this.title) + "</title>" : "") +
      body +
      "</svg>";
    this.renderer.setProperty(this.el.nativeElement, "innerHTML", svg);
  }
}
`;

export function buildAngular(outDir = path.join(root, "packages/icons-angular/dist")) {
  const { manifest, body } = loadIcons();
  fresh(outDir);
  // 1. Compile the component in Angular's partial mode (linked by the app's Angular CLI, any version ≥ the minimum).
  const src = path.join(outDir, "..", ".build");
  fs.rmSync(src, { recursive: true, force: true });
  write(path.join(src, "lite-icon.component.ts"), ANGULAR_COMPONENT);
  write(
    path.join(src, "tsconfig.json"),
    JSON.stringify({
      compilerOptions: {
        target: "ES2022",
        module: "ES2022",
        moduleResolution: "bundler",
        declaration: true,
        strict: true,
        skipLibCheck: true,
        useDefineForClassFields: false,
        lib: ["ES2022", "DOM"],
        outDir: path.relative(src, outDir),
        rootDir: ".",
        typeRoots: [],
        types: [],
      },
      files: ["lite-icon.component.ts"],
      angularCompilerOptions: { compilationMode: "partial", strictTemplates: true, enableI18nLegacyMessageIdFormat: false },
    }),
  );
  execFileSync(process.execPath, [path.join(root, "node_modules/@angular/compiler-cli/bundles/src/bin/ngc.js"), "-p", path.join(src, "tsconfig.json")], {
    stdio: "inherit",
    cwd: root,
  });
  fs.rmSync(src, { recursive: true, force: true });
  // 2. Icon data, the same strings as the @liteds/icons core package (heartIcon, heartSolidIcon …).
  const names: Record<Style, string[]> = { stroke: [], solid: [], twotone: [] };
  for (const style of STYLES) {
    const esm: string[] = [];
    const dts: string[] = [];
    for (const icon of manifest) {
      const name = `${coreName(icon.slug)}Icon`;
      names[style].push(name);
      esm.push(`/** ${icon.name} (${LABEL[style]}) */`, `export const ${name} = ${JSON.stringify(body(style, icon.slug))};`);
      dts.push(`/** ${icon.name} (${LABEL[style]}) — https://liteicons.vercel.app/icons/${icon.slug} */`, `export declare const ${name}: string;`);
    }
    write(path.join(outDir, `${style}.js`), esm.join("\n") + "\n");
    write(path.join(outDir, `${style}.d.ts`), dts.join("\n") + "\n");
  }
  const index = ['export { LiteIconComponent } from "./lite-icon.component.js";', ...rootExports(names, (s) => `./${s}.js`)];
  write(path.join(outDir, "index.js"), index.join("\n") + "\n");
  write(path.join(outDir, "index.d.ts"), index.join("\n") + "\n");
  writeMeta(outDir, (slug) => {
    const base = coreName(slug);
    return { stroke: `${base}StrokeIcon`, solid: `${base}SolidIcon`, twotone: `${base}TwotoneIcon` };
  });
  return { icons: manifest.length, exports: manifest.length * 3 };
}

export const FRAMEWORKS = { vue: buildVue, "react-native": buildReactNative, svelte: buildSvelte, astro: buildAstro, angular: buildAngular };
