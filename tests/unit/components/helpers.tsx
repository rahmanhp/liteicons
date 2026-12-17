import fs from "node:fs";
import path from "node:path";
import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { Toaster } from "@/components/toast";

/** Renders inside the Toaster, like the site's layout, so toasts can be checked. */
export const renderWithToasts = (ui: ReactElement) => render(ui, { wrapper: Toaster });

/** The inner markup of an icon's SVG file, as the browser gets it from /data. */
export function iconBody(slug: string, style: "stroke" | "solid" | "twotone" = "stroke") {
  const svg = fs.readFileSync(path.join(__dirname, "../../../icons", style, `${slug}.svg`), "utf8");
  return svg.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
}
