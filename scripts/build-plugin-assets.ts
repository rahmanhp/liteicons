/**
 * Renders the Figma Community listing images for the plugin into figma-plugin/assets:
 * icon.png (128 × 128) and cover.png (1920 × 1080). Run: npx tsx scripts/build-plugin-assets.ts
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(__dirname, "..");
const out = path.join(root, "figma-plugin/assets");
const body = (style: string, slug: string) =>
  fs.readFileSync(path.join(root, "icons", style, `${slug}.svg`), "utf8").replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
const LOGO = '<rect width="24" height="24" rx="6" fill="#0a0a0a"/><path d="M8 6.5v11h8" fill="none" stroke="#fff" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"/>';

async function main() {
  fs.mkdirSync(out, { recursive: true });
  await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24">${LOGO}</svg>`))
    .png()
    .toFile(path.join(out, "icon.png"));

  const picks = [
    "heart", "house", "magnifying", "bell", "star", "gear", "users", "trash", "camera", "chat-bot", "cloud", "lock",
    "envelope", "calendar", "map-trifold", "music-note", "shopping-bag", "sun", "moon", "bookmark", "folder", "image", "link", "download-simple",
  ].filter((s) => fs.existsSync(path.join(root, "icons/stroke", `${s}.svg`)));
  const styles = ["stroke", "solid", "twotone"];
  const cell = 120;
  let grid = "";
  picks.slice(0, 24).forEach((slug, i) => {
    const col = i % 6;
    const row = Math.floor(i / 6);
    const style = styles[(col + row) % 3];
    const x = 1040 + col * cell;
    const y = 220 + row * cell;
    grid += `<rect x="${x}" y="${y}" width="${cell - 16}" height="${cell - 16}" rx="20" fill="#fafafa" stroke="#e8e8e8" stroke-width="2"/>`;
    grid += `<svg x="${x + 28}" y="${y + 28}" width="48" height="48" viewBox="0 0 24 24" fill="#0a0a0a">${body(style, slug).replace(/id="([^"]+)"/g, `id="c${i}-$1"`).replace(/url\(#/g, `url(#c${i}-`)}</svg>`;
  });
  const cover = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
  <rect width="1920" height="1080" fill="#ffffff"/>
  <svg x="140" y="300" width="112" height="112" viewBox="0 0 24 24">${LOGO}</svg>
  <text x="140" y="540" font-family="Inter, Helvetica, Arial, sans-serif" font-size="112" font-weight="700" letter-spacing="-4" fill="#0a0a0a">Lite Icons</text>
  <text x="144" y="620" font-family="Inter, Helvetica, Arial, sans-serif" font-size="40" fill="#616161">1,253 free icons · Stroke, Solid, Twotone</text>
  <text x="144" y="676" font-family="Inter, Helvetica, Arial, sans-serif" font-size="40" fill="#616161">Search and insert in one click</text>
  ${grid}
</svg>`;
  await sharp(Buffer.from(cover)).png().toFile(path.join(out, "cover.png"));
  console.log("figma-plugin/assets: icon.png, cover.png");
}
main();
