import { ImageResponse } from "next/og";
import { ICONS } from "@/lib/icons";

export const alt = "Lite Icons — free SVG icons in Solid, Stroke and Twotone";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Simple share image: logo, name, one line, and the address. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", background: "#ffffff", color: "#0a0a0a", padding: "0 104px" }}>
        <svg width="96" height="96" viewBox="0 0 24 24">
          <rect width="24" height="24" rx="6" fill="#0a0a0a" />
          <path d="M8 6.5v11h8" fill="none" stroke="#ffffff" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{ fontSize: 104, fontWeight: 700, letterSpacing: -4, marginTop: 40 }}>Lite Icons</div>
        <div style={{ fontSize: 38, color: "#616161", marginTop: 12 }}>
          {`${ICONS.length.toLocaleString("en-US")} free icons · Stroke, Solid, Twotone`}
        </div>
        <div style={{ fontSize: 28, color: "#6b6b6b", marginTop: 56 }}>liteicons.vercel.app</div>
      </div>
    ),
    size,
  );
}
