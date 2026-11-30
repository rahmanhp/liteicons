import type { Metadata } from "next";
import { ProsePage } from "@/components/prose-page";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy & cookies",
  description: "Lite Icons does not use cookies, analytics or trackers. The only thing stored is your theme choice, in your own browser.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <ProsePage
      eyebrow="Legal"
      title="Privacy & cookies"
      intro={<p>Lite Icons does not use cookies, analytics or advertising trackers, and it has no accounts. You don’t need to accept anything to use it.</p>}
      updated="November 30, 2026"
      toc={[
        { id: "data", label: "What we collect" },
        { id: "cookies", label: "Cookies & storage" },
        { id: "hosting", label: "Hosting" },
        { id: "rights", label: "Your rights" },
        { id: "changes", label: "Changes" },
      ]}
    >
      <h2 id="data">What we collect</h2>
      <p>
        Nothing that identifies you. The site has no sign-up, no forms and no analytics. Searches, filters and copied
        icons stay in your browser and are never sent to us.
      </p>

      <h2 id="cookies">Cookies & storage</h2>
      <p>
        We set <strong>no cookies</strong>. That is why there is no cookie banner. The site uses your browser’s local
        storage for one setting:
      </p>
      <table>
        <thead>
          <tr>
            <th>Key</th>
            <th>Purpose</th>
            <th>Kept until</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>theme</code>
            </td>
            <td>Remembers light or dark mode. Strictly necessary for a setting you chose.</td>
            <td>You clear site data</td>
          </tr>
        </tbody>
      </table>
      <p>
        The page URL also holds your current search and filters (for example <code>?q=heart</code>) so you can share a
        view. That stays on your device unless you share the link.
      </p>

      <h2 id="hosting">Hosting</h2>
      <p>
        The site is hosted on Vercel. Like any web host, Vercel processes technical data such as IP addresses in server
        logs to deliver pages and protect against abuse. We don’t use those logs to identify visitors. See{" "}
        <a href="https://vercel.com/legal/privacy-policy">Vercel’s privacy policy</a>.
      </p>
      <p>Fonts are bundled with the site, so no request goes to a third-party font service.</p>

      <h2 id="rights">Your rights</h2>
      <p>
        Because we don’t store personal data, there is nothing for us to export or delete. You can clear the theme
        setting at any time by clearing this site’s data in your browser. Questions:{" "}
        <a href={`${SITE.repo}/issues`}>open an issue on GitHub</a>.
      </p>

      <h2 id="changes">Changes</h2>
      <p>
        If we add analytics or anything that uses cookies, we will update this page first and ask for consent where the
        law requires it.
      </p>
    </ProsePage>
  );
}
