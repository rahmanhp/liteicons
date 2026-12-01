import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { StatsDashboard } from "@/components/stats-dashboard";

// Private, password-protected (see src/middleware.ts) and kept out of search engines.
export const metadata: Metadata = {
  title: "Stats",
  robots: { index: false, follow: false, nocache: true },
};

export default function StatsPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-10 sm:px-6">
        <StatsDashboard />
      </main>
      <SiteFooter />
    </div>
  );
}
