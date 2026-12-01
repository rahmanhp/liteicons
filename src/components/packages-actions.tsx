"use client";

import { useState } from "react";
import { SITE } from "@/lib/site";
import { track } from "@/lib/track";
import { Glyph } from "./glyph";

/** An install command with a copy button. */
export function CopyCommand({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center justify-between gap-2 rounded-lg border border-line bg-surface py-1 pl-3 pr-1">
      <code className="min-w-0 py-1.5 font-mono text-[12.5px] [overflow-wrap:anywhere]">{command}</code>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(command);
            setCopied(true);
            setTimeout(() => setCopied(false), 1400);
          } catch {}
        }}
        aria-label={copied ? "Copied" : `Copy “${command}”`}
        className="grid size-8 shrink-0 place-items-center rounded-md text-fg-muted transition-colors hover:bg-muted hover:text-fg"
      >
        <Glyph name={copied ? "check" : "copy"} size={16} />
      </button>
    </div>
  );
}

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
