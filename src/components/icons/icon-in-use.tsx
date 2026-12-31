"use client";

import { IconSvg } from "@/components/icon-svg";
import { EXAMPLE } from "@/content/icon-page";
import type { IconStyle } from "@/lib/icons";

/**
 * A drawing with ids of its own. Icons with a mask name it, and the same icon is also in the tool above, where a hidden
 * one would take the mask away from this one.
 */
const own = (body: string, id: string) => body.replace(/(\bid="|url\(#)([^")]+)/g, `$1${id}-$2`);

/** The icon at work in a small screen: an icon button, a selected item, an empty state and a button with a label. */
export function IconInUse({ name, bodies }: { name: string; bodies: Record<IconStyle, string> }) {
  const t = EXAMPLE;
  return (
    <div className="w-full max-w-120 overflow-hidden rounded-xl border border-line bg-bg text-left shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-line py-2 pr-2 pl-4">
        <p className="text-body font-semibold text-fg">{t.title}</p>
        <span data-part="button" role="img" aria-label={name} className="grid size-10 place-items-center rounded-md text-fg-muted transition-colors hover:bg-muted hover:text-fg">
          <IconSvg body={own(bodies.stroke, "use-a")} size={20} />
        </span>
      </div>
      <div className="flex flex-col @sm:flex-row">
        <ul className="flex shrink-0 gap-1 border-line p-2 max-@sm:border-b @sm:w-40 @sm:flex-col @sm:border-r">
          <li data-part="selected" className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-md bg-primary-subtle px-2.5 text-small font-medium text-link @sm:flex-none">
            <IconSvg body={own(bodies.solid, "use-b")} size={20} className="shrink-0" />
            <span className="truncate">{name}</span>
          </li>
          {t.items.map((item) => (
            <li key={item} className="flex h-9 items-center rounded-md px-2.5 text-small text-fg-muted">
              {item}
            </li>
          ))}
        </ul>
        <div className="flex min-w-0 flex-1 flex-col items-center gap-1 px-4 py-8 text-center">
          <span data-part="empty" className="mb-2 text-link">
            <IconSvg body={own(bodies.twotone, "use-c")} size={40} />
          </span>
          <p className="text-body font-semibold text-fg">{t.empty.title}</p>
          <p className="text-small text-fg-muted">{t.empty.text}</p>
          <span data-part="label" className="mt-4 inline-flex h-9 max-w-full items-center gap-2 rounded-md bg-primary px-3.5 text-small font-medium text-primary-fg">
            <IconSvg body={own(bodies.stroke, "use-d")} size={16} className="shrink-0" />
            <span className="truncate">{name}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
