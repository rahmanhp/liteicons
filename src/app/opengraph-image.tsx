import { ImageResponse } from "next/og";
import { ICONS } from "@/lib/icons";

export const alt = "Lite Icons — free SVG icons in Solid, Stroke and Twotone";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0a0a0a", color: "#fff", padding: 96 }}>
        <div style={{ width: 72, height: 72, borderRadius: 18, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", color: "#0a0a0a", fontSize: 44, fontWeight: 700 }}>L</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 112, fontWeight: 700, letterSpacing: -4 }}>Lite Icons</div>
          <div style={{ fontSize: 36, opacity: 0.6, marginTop: 12 }}>
            {`${ICONS.length.toLocaleString("en-US")} free icons · Solid · Stroke · Twotone`}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
