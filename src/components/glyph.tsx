import { UI_ICONS, type UiIconName } from "@/generated/ui-icons";

/** UI glyph rendered from the Lite Icons library itself (Stroke style). */
export function Glyph({
  name,
  size = 16,
  className,
}: {
  name: UiIconName;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      dangerouslySetInnerHTML={{ __html: UI_ICONS[name] }}
    />
  );
}

/** Lite Icons logo. Official for now; it can still change before the first public release. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className ?? ""}`}>
      <svg aria-hidden width="24" height="24" viewBox="0 0 24 24" className="shrink-0">
        <rect width="24" height="24" rx="6" fill="currentColor" />
        <path d="M8 6.5v11h8" stroke="var(--inverse)" strokeWidth="2.25" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="text-[15px] font-semibold tracking-[-0.01em]">Lite Icons</span>
    </span>
  );
}
