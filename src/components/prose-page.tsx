import Link from "next/link";
import { SiteFooter, SiteHeader } from "./site-chrome";

export type TocItem = { id: string; label: string };

/** Shared layout for long-form pages (docs, license, legal). */
export function ProsePage({
  eyebrow,
  title,
  intro,
  updated,
  toc,
  children,
}: {
  eyebrow: string;
  title: string;
  intro?: React.ReactNode;
  updated?: string;
  toc?: TocItem[];
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <div className="mx-auto flex w-full max-w-[1120px] flex-1 gap-12 px-4 py-10 sm:px-6 sm:py-14">
        {toc && (
          <aside className="sticky top-24 hidden h-fit w-48 shrink-0 lg:block">
            <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">On this page</p>
            <ul className="mt-3 space-y-1.5">
              {toc.map((t) => (
                <li key={t.id}>
                  <Link href={`#${t.id}`} className="text-[13px] text-fg-muted transition-colors hover:text-fg">
                    {t.label}
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        )}
        <main className="min-w-0 max-w-[720px] flex-1">
          <p className="text-[13px] font-medium text-fg-muted">{eyebrow}</p>
          <h1 className="mt-2 text-[32px] font-semibold leading-tight tracking-[-0.03em] sm:text-[44px]">{title}</h1>
          {intro && <div className="mt-4 text-[16px] leading-relaxed text-fg-muted">{intro}</div>}
          {updated && <p className="mt-3 text-[13px] text-fg-subtle">Last updated {updated}</p>}
          <div className="prose-lite mt-10">{children}</div>
        </main>
      </div>
      <SiteFooter />
    </div>
  );
}
