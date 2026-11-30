import { memo } from "react";

export const IconSvg = memo(function IconSvg({
  body,
  size,
  color,
  className,
}: {
  body: string;
  size: number;
  color?: string;
  className?: string;
}) {
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color || "currentColor"}
      className={className}
      dangerouslySetInnerHTML={{ __html: body }}
    />
  );
});
