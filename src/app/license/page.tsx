import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage } from "@/components/prose-page";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "License",
  description: "Lite Icons are free for personal and commercial use under the MIT License. Attribution is appreciated, not required.",
  alternates: { canonical: "/license" },
};

export default function LicensePage() {
  return (
    <ProsePage
      eyebrow="License"
      title="MIT License"
      intro={<p>Use the icons in personal and commercial projects, modify them, and redistribute them. Keep the license notice when you redistribute the icon set itself.</p>}
      updated="November 30, 2026"
    >
      <h2>In short</h2>
      <table>
        <thead>
          <tr>
            <th>You can</th>
            <th>Please don’t</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Use icons in websites, apps, products, client work, print and video</td>
            <td>Sell the icons on their own, as an icon pack or font, as if they were yours</td>
          </tr>
          <tr>
            <td>Change colors, sizes and shapes</td>
            <td>Claim you designed the original set</td>
          </tr>
          <tr>
            <td>Use them without credit (credit is appreciated)</td>
            <td>Remove the license notice when redistributing the full set</td>
          </tr>
        </tbody>
      </table>
      <p>
        The table is a plain-language summary. The license text below is what applies. Read the{" "}
        <Link href="/terms">terms of use</Link> for the website itself.
      </p>

      <h2>License text</h2>
      <pre>
        <code>{`MIT License

Copyright (c) 2026 ${SITE.author}

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`}</code>
      </pre>

      <h2>Attribution</h2>
      <p>Not required. If you want to credit the set, this is enough:</p>
      <pre>
        <code>{`Icons by Lite Icons (${SITE.url})`}</code>
      </pre>

      <h2>Trademarks</h2>
      <p>
        Some icons depict symbols such as currency signs or common UI conventions. They are generic shapes. The MIT
        License covers the drawings, not any third-party trademark they might resemble.
      </p>
    </ProsePage>
  );
}
