import { PageToc, type TocItem } from "./page-toc";
import { SiteFooter, SiteHeader } from "./site-chrome";

export type { TocItem };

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
    <div className={`flex min-h-dvh flex-col ${toc ? "pb-20 lg:pb-0" : ""}`}>
      <SiteHeader />
      <div className="mx-auto flex w-full max-w-[1120px] flex-1 gap-12 px-4 py-10 sm:px-6 sm:py-14">
        {toc && <PageToc toc={toc} />}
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
