"use client";

import NextLink from "@/components/site/link";

/** Tiles that lead to other icons. */
export function RelatedIcons({ slugs }: { slugs: string[] }) {
  return (
    <ul className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(4.25rem,1fr))] gap-2">
      {slugs.map((slug) => (
        <li key={slug}>
          <NextLink href={`/icons/${slug}`} className="flex aspect-[6/7] flex-col items-center justify-center gap-2.5 rounded-lg border border-line px-1 text-fg transition-colors hover:bg-muted">
            {/* Drawn from the static SVG as a mask, so it takes the text color without inlining each icon. */}
            <span
              aria-hidden="true"
              className="size-5 bg-current [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain]"
              style={{ maskImage: `url(/svg/stroke/${slug}.svg)` }}
            />
            <span className="w-full truncate text-center text-caption text-fg-muted">{slug}</span>
          </NextLink>
        </li>
      ))}
    </ul>
  );
}
