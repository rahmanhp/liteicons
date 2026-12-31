"use client";

import { PauseStrokeIcon, PlayStrokeIcon } from "@liteds/icons-react";
import { useEffect, useState } from "react";
import { IconSvg } from "@/components/icon-svg";
import { en as copy } from "@/content/en";
import { HOME_SETS, type HomeSet } from "@/lib/home-icons";
import { STYLES } from "@/lib/icons";

const t = copy.home.rows;
const COUNT = 22;

function shuffle<T>(list: T[]) {
  const next = [...list];
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

/**
 * One row per style, moving without an end: the first and the last one way, the middle one the other. The icons and the
 * directions are picked at random on every visit. The page is static, so it comes with empty tiles that stand still; the
 * rows set off when the drawings fade in, and nothing jumps. They rest under the pointer and with Reduce Motion.
 */
export function IconRows() {
  const [pick, setPick] = useState<{ icons: HomeSet[string][]; flip: boolean } | null>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    let gone = false;
    const sets = shuffle(Array.from({ length: HOME_SETS }, (_, n) => n)).slice(0, 2);
    Promise.all(sets.map((n) => fetch(`/data/home-${n}.json`).then((res) => (res.ok ? (res.json() as Promise<HomeSet>) : Promise.reject(res.status)))))
      .then((loaded) => {
        if (gone) return;
        const icons = shuffle(loaded.flatMap((set) => Object.values(set))).slice(0, COUNT);
        setPick({ icons, flip: Math.random() < 0.5 });
      })
      // Without the drawings the tiles stay empty; the rest of the page does not need them.
      .catch(() => {});
    return () => {
      gone = true;
    };
  }, []);

  return (
    <div className="relative overflow-hidden rounded-xl border border-line bg-surface py-4 shadow-md md:py-6" data-icon-rows={pick ? "on" : undefined}>
      <p className="sr-only">{t.label}</p>
      <div aria-hidden="true" className="flex flex-col gap-2 mask-x-from-85% md:gap-3">
        {STYLES.map((style, row) => (
          <div
            key={style}
            className="icon-row flex w-max"
            data-back={(row === 1) !== Boolean(pick?.flip) || undefined}
            style={{ animationPlayState: paused ? "paused" : undefined }}
          >
            {/* Twice the same icons: when the first half has left, the row starts over without a seam. */}
            {Array.from({ length: COUNT * 2 }, (_, i) => (
              <div key={i} className="pr-2 md:pr-3">
                <div className="grid size-20 place-items-center rounded-lg border border-line bg-bg text-fg md:size-28">
                  {pick && <IconSvg body={pick.icons[i % COUNT][row]} size={24} className="size-10 md:size-12" />}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
      {/* For the keyboard, which has no pointer to rest on the rows: seen only while it has the focus. */}
      <button
        type="button"
        onClick={() => setPaused(!paused)}
        className="sr-only right-3 bottom-3 inline-flex h-9 items-center gap-2 rounded-md border border-line bg-bg px-3 text-small text-fg focus-visible:not-sr-only focus-visible:absolute! focus-visible:inline-flex focus-visible:h-9 focus-visible:px-3"
      >
        {paused ? <PlayStrokeIcon aria-hidden="true" className="size-4" /> : <PauseStrokeIcon aria-hidden="true" className="size-4" />}
        {paused ? t.play : t.pause}
      </button>
    </div>
  );
}
