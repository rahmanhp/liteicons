"use client";

import { SITE } from "@/lib/site";
import { track } from "@/lib/track";
import { Glyph } from "./glyph";

/** Direct links to the two "Download all" ZIPs. */
export function DownloadAllLinks() {
  return (
    <div className="flex flex-wrap gap-2">
      {(["black", "white"] as const).map((v) => (
        <a
          key={v}
          href={`/downloads/lite-icons-v${SITE.version}-${v}.zip`}
          download={`lite-icons-v${SITE.version}.zip`}
          onClick={() => track({ e: "download_all", v })}
          className={`inline-flex h-9 items-center gap-2 rounded-lg px-3 text-[13px] font-medium transition-colors ${
            v === "black" ? "bg-fg text-inverse hover:opacity-90" : "border border-line hover:border-line-strong hover:bg-surface"
          }`}
        >
          <Glyph name="download-simple" size={16} />
          {v === "black" ? "Black version" : "White version"}
        </a>
      ))}
    </div>
  );
}
