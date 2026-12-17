"use client";

import { CancelStrokeIcon } from "@liteds/icons-react";
import { IconButton } from "@liteds/react/icon-button";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";

const t = copy.browser;

/**
 * Figma `Icon color`: a 40px field with a swatch and "Auto" (the icons follow the text color) or the picked hex. The
 * native color picker sits over the swatch; a reset button brings back Auto.
 */
export function ColorField({
  value,
  onChange,
  autoLabel = t.auto,
  reset = true,
  className,
}: {
  value: string;
  onChange: (color: string) => void;
  /** Text shown while the color is automatic. */
  autoLabel?: string;
  /** Show the reset (×) button inside the field; turn off when a separate Reset button sits beside it. */
  reset?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex h-10 shrink-0 items-center gap-1 rounded-lg border border-line bg-bg pr-1 pl-3", className)}>
      <label className="relative flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2 pr-2 text-small whitespace-nowrap text-fg">
        <span
          aria-hidden="true"
          className={cn("size-4 rounded-sm border border-line", !value && "bg-fg")}
          style={value ? { background: value } : undefined}
        />
        <input
          type="color"
          value={value || "#0a0a0a"}
          onChange={(event) => onChange(event.target.value.toLowerCase())}
          aria-label={t.color}
          className="absolute inset-0 size-full cursor-pointer opacity-0"
        />
        <span className={cn("truncate", value && "font-mono text-caption uppercase")}>{value || autoLabel}</span>
      </label>
      {value && reset && (
        <IconButton variant="ghost" size="sm" aria-label={t.resetColor} onClick={() => onChange("")}>
          <CancelStrokeIcon aria-hidden="true" />
        </IconButton>
      )}
    </div>
  );
}
