"use client";

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  size = "md",
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  size?: "sm" | "md";
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={`inline-flex shrink-0 rounded-lg border border-line bg-surface p-0.5 ${size === "sm" ? "h-8" : "h-10"}`}
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`rounded-md px-3 font-medium text-fg-muted transition-[background-color,color,box-shadow] duration-150 hover:text-fg aria-checked:bg-bg aria-checked:text-fg aria-checked:shadow-[0_0_0_1px_var(--line-strong)] ${size === "sm" ? "text-[12px]" : "text-[13px]"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
