import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage } from "@/components/prose-page";

export const metadata: Metadata = {
  title: "Terms of use",
  description: "Terms for using the Lite Icons website. The icons themselves are covered by the Lite Icons License.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <ProsePage
      eyebrow="Legal"
      title="Terms of use"
      intro={<p>These terms cover the Lite Icons website. The icons themselves are covered by the <Link href="/license">Lite Icons License</Link>.</p>}
      updated="November 30, 2026"
    >
      <h2>Using the site</h2>
      <p>
        You can browse, copy and download icons freely. Please don’t try to disrupt the site, scrape it at a rate that
        degrades it for others, or use it to distribute malware.
      </p>

      <h2>The icons</h2>
      <p>
        Icons are provided under the <Link href="/license">Lite Icons License</Link>. If these terms and the license ever
        disagree about the icons, the license wins.
      </p>

      <h2>No warranty</h2>
      <p>
        The site and icons are provided “as is”. We try to keep them accurate and available, but we can’t guarantee the
        site will always be online or error-free, and we are not liable for losses from using it, as far as the law
        allows.
      </p>

      <h2>Links</h2>
      <p>The site is hosted on Vercel. Third-party services have their own terms.</p>

      <h2>Changes</h2>
      <p>
        We may update these terms. The date at the top shows the latest version.
      </p>
    </ProsePage>
  );
}
