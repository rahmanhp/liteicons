"use client";

import NextLink from "@/components/site/link";
import { TILE, TILE_NAME } from "./tile";

/** Eight tiles that lead to other icons: 2 × 4 on a phone, 4 × 2 on a tablet, one row above that. */
export function RelatedIcons({ slugs }: { slugs: string[] }) {
  return (
    <ul className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
      {slugs.map((slug) => (
        <li key={slug}>
          <NextLink href={`/icons/${slug}`} className={TILE}>
            {/* Drawn from the static SVG as a mask, so it takes the text color without inlining each icon. */}
            <span
              aria-hidden="true"
              className="m-3 size-12 bg-current [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain]"
              style={{ maskImage: `url(/svg/stroke/${slug}.svg)` }}
            />
            <span className={TILE_NAME}>{slug}</span>
          </NextLink>
        </li>
      ))}
    </ul>
  );
}
