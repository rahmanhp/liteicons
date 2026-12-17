import manifest from "../../icons/manifest.json";
import tags from "../../icons/tags.json";

export const STYLES = ["stroke", "solid", "twotone"] as const;
export type IconStyle = (typeof STYLES)[number];

/** The order styles are shown in (Figma): Solid, Stroke, Twotone. Stroke stays the default. */
export const STYLE_ORDER: readonly IconStyle[] = ["solid", "stroke", "twotone"];

export const STYLE_LABEL: Record<IconStyle, string> = {
  stroke: "Stroke",
  solid: "Solid",
  twotone: "Twotone",
};

export type IconMeta = { name: string; slug: string; category: string; tags?: string[] };

const TAGS = tags as Record<string, string[]>;

/** Every icon with its search tags (from the Figma Icon List, see icons/tags.json). */
export const ICONS: IconMeta[] = manifest.map((icon) => ({ ...icon, tags: TAGS[icon.slug] ?? [] }));

export const CATEGORIES: { name: string; count: number }[] = Object.entries(
  ICONS.reduce<Record<string, number>>((acc, icon) => {
    acc[icon.category] = (acc[icon.category] ?? 0) + 1;
    return acc;
  }, {}),
)
  .map(([name, count]) => ({ name, count }))
  .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

export const ICON_BY_SLUG = new Map(ICONS.map((icon) => [icon.slug, icon]));

export type StyleData = Record<string, string>;
const cache = new Map<IconStyle, Promise<StyleData>>();

/** Loads the SVG bodies for one style; each style is fetched once per session. */
export function loadStyle(style: IconStyle): Promise<StyleData> {
  let pending = cache.get(style);
  if (!pending) {
    pending = fetch(`/data/${style}.json`).then((res) => {
      if (!res.ok) throw new Error(`Failed to load ${style} icons (${res.status})`);
      return res.json();
    });
    pending.catch(() => cache.delete(style));
    cache.set(style, pending);
  }
  return pending;
}

export function toSvg(body: string, { size = 24, color = "currentColor" } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${color}">${body}</svg>`;
}

export function componentName(icon: IconMeta) {
  const pascal = icon.slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
  return `${/^\d/.test(pascal) ? "Icon" : ""}${pascal}Icon`;
}

const STYLE_SUFFIX: Record<IconStyle, string> = { stroke: "Stroke", solid: "Solid", twotone: "Twotone" };

/** The component's name in @liteds/icons-react: HeartStrokeIcon, HeartSolidIcon, HeartTwotoneIcon. */
export function reactName(icon: IconMeta, style: IconStyle) {
  return componentName(icon).replace(/Icon$/, `${STYLE_SUFFIX[style]}Icon`);
}

/** How to use the icon from the React package, as shown in the Code format tabs and on the icon page. */
export function reactUsage(icon: IconMeta, style: IconStyle, size = 24) {
  const name = reactName(icon, style);
  return `import { ${name} } from "@liteds/icons-react";\n\n<${name} size={${size}} />`;
}

/** The icon's data export in @liteds/icons: heartStrokeIcon, heartSolidIcon, heartTwotoneIcon. */
export function dataName(icon: IconMeta, style: IconStyle) {
  const camel = icon.slug.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());
  return `${/^\d/.test(camel) ? "icon" : ""}${camel}${STYLE_SUFFIX[style]}Icon`;
}

/** "How to use" on the icon page: install and use the icon from React, as an SVG file, or from plain JavaScript. */
export function usageSnippets(icon: IconMeta, style: IconStyle, cdn: string) {
  const name = reactName(icon, style);
  const data = dataName(icon, style);
  return {
    react: {
      install: "npm install @liteds/icons-react",
      code: `import { ${name} } from "@liteds/icons-react";\n\nexport function Example() {\n  return (\n    <button type="button">\n      <${name} size={20} aria-hidden="true" />\n      ${icon.name}\n    </button>\n  );\n}`,
      language: "tsx",
    },
    svg: {
      install: "npm install @liteds/icons",
      code: `<img\n  src="${cdn}/${style}/${icon.slug}.svg"\n  alt="${icon.name}"\n  width="24"\n  height="24"\n/>`,
      language: "html",
    },
    javascript: {
      install: "npm install @liteds/icons",
      code: `import { ${data}, toSvg } from "@liteds/icons";\n\nbutton.innerHTML = toSvg(${data}, { size: 20, title: "${icon.name}" });`,
      language: "js",
    },
  } as const;
}

/** The SVG as a CSS-ready data URI (url("data:image/svg+xml,…")). */
export function toDataUri(svg: string) {
  return `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, "%27").replace(/"/g, "%22")}")`;
}

export function toJsx(icon: IconMeta, body: string, { size = 24, color = "currentColor", style = "stroke" as IconStyle } = {}) {
  const jsxBody = body
    .replace(/fill-rule=/g, "fillRule=")
    .replace(/clip-rule=/g, "clipRule=")
    .replace(/><\//g, ">\n      </")
    .replace(/(<(?:path|g|mask|rect|defs)\b)/g, "\n      $1")
    .trim();
  return `export function ${reactName(icon, style)}(props) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={${size}}
      height={${size}}
      viewBox="0 0 24 24"
      fill="${color}"
      {...props}
    >
      ${jsxBody}
    </svg>
  );
}
`;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function svgToPng(svg: string, px: number): Promise<Blob> {
  const img = new Image();
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Could not render the icon"));
      img.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = px;
    canvas.getContext("2d")!.drawImage(img, 0, 0, px, px);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG export failed"))), "image/png"),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}
