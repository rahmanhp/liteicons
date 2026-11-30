import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage } from "@/components/prose-page";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "License",
  description:
    "Lite Icons are free for personal and commercial use under the Lite Icons License. Credit is required, and the icons may not be resold.",
  alternates: { canonical: "/license" },
};

// The page shows the repository's LICENSE file, so the two can't drift apart.
const LICENSE_TEXT = fs.readFileSync(path.join(process.cwd(), "LICENSE"), "utf8").trim();

export default function LicensePage() {
  return (
    <ProsePage
      eyebrow="License"
      title="Lite Icons License"
      intro={
        <p>
          Use, modify and share the icons for free in personal and commercial projects. Credit the author, and don’t
          sell the icons themselves.
        </p>
      }
      updated="November 30, 2026"
    >
      <h2>In short</h2>
      <table>
        <thead>
          <tr>
            <th>You can</th>
            <th>You can’t</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Use icons in websites, apps, products, client work, print and video, including commercial ones</td>
            <td>Sell the icons, modified or not, on their own or as an icon pack, font or UI kit</td>
          </tr>
          <tr>
            <td>Change colors, sizes and shapes</td>
            <td>Offer the icons through a paid download, subscription or marketplace</td>
          </tr>
          <tr>
            <td>Share the icons for free, with credit and this license</td>
            <td>Use them without credit, or claim you designed them</td>
          </tr>
        </tbody>
      </table>
      <p>
        The table is a plain-language summary. The license text below is what applies. Read the{" "}
        <Link href="/terms">terms of use</Link> for the website itself.
      </p>

      <h2>Credit</h2>
      <p>
        Required wherever the icons are used or shared, in a place where credits normally appear: an about or credits
        page, documentation, a README, a description or the end credits. For example:
      </p>
      <pre tabIndex={0}>
        <code>{`Icons by Lite Icons (${SITE.author}), ${SITE.url}`}</code>
      </pre>

      <h2>License text</h2>
      <pre tabIndex={0}>
        <code>{LICENSE_TEXT}</code>
      </pre>

      <h2>Trademarks</h2>
      <p>
        Some icons depict symbols such as currency signs or common UI conventions. They are generic shapes. The license
        covers the drawings, not any third-party trademark they might resemble.
      </p>
    </ProsePage>
  );
}
