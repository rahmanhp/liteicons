import "server-only";
import fs from "node:fs";
import path from "node:path";
import { STYLES, type IconStyle } from "./icons";

const root = path.join(process.cwd(), "icons");

/** Reads one icon's SVG body (inner markup) for every style at build time. */
export function readIconBodies(slug: string): Record<IconStyle, string> {
  return Object.fromEntries(
    STYLES.map((style) => {
      const svg = fs.readFileSync(path.join(root, style, `${slug}.svg`), "utf8");
      return [style, svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "")];
    }),
  ) as Record<IconStyle, string>;
}
