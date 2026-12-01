import { strToU8, zip, type Zippable } from "fflate";
import { BUNDLE_FILE, bundleFileName, bundleReadme, type BundleItem } from "./bundle";
import { downloadBlob, loadStyle, svgToPng, toSvg, type IconStyle } from "./icons";
import { LICENSE_TEXT } from "@/generated/license";
import { SITE } from "./site";

/**
 * Builds and downloads the bundle ZIP in the browser:
 * lite-icons-bundle/{svg,png}/<file>, README.txt and LICENSE.txt.
 * `autoInk` is the color used for PNGs of items left on automatic color (the theme's text color).
 */
export async function downloadBundle(items: BundleItem[], autoInk: string, onProgress?: (done: number, total: number) => void) {
  const styles = [...new Set(items.map((i) => i.style))] as IconStyle[];
  const data = Object.fromEntries(await Promise.all(styles.map(async (s) => [s, await loadStyle(s)] as const)));
  const root = "lite-icons-bundle";
  const files: Zippable = {};
  let done = 0;
  for (const item of items) {
    const body = data[item.style][item.slug];
    if (!body) continue;
    const name = bundleFileName(item);
    files[`${root}/svg/${name}.svg`] = strToU8(toSvg(body, { color: item.color || "currentColor" }));
    const png = await svgToPng(toSvg(body, { size: 512, color: item.color || autoInk }), 512);
    files[`${root}/png/${name}.png`] = [new Uint8Array(await png.arrayBuffer()), { level: 0 }];
    onProgress?.(++done, items.length);
  }
  files[`${root}/README.txt`] = strToU8(bundleReadme(items, SITE.url, SITE.author));
  // The license always travels with the icons (it's compiled in, so it can't go missing).
  files[`${root}/LICENSE.txt`] = strToU8(LICENSE_TEXT);

  const bytes = await new Promise<Uint8Array>((resolve, reject) =>
    zip(files, { level: 6 }, (err, out) => (err ? reject(err) : resolve(out))),
  );
  downloadBlob(new Blob([bytes as BlobPart], { type: "application/zip" }), BUNDLE_FILE);
}
