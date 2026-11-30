import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[720px] flex-1 flex-col items-start justify-center px-4 py-24 sm:px-6">
        <p className="text-[13px] font-medium text-fg-muted">404</p>
        <h1 className="mt-2 text-[32px] font-semibold tracking-[-0.03em]">This page doesn’t exist</h1>
        <p className="mt-3 text-[15px] text-fg-muted">The icon may have been renamed. Search for it instead.</p>
        <Link href="/" className="mt-6 inline-flex h-10 items-center rounded-lg bg-fg px-4 text-[14px] font-medium text-inverse">
          Browse icons
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}
