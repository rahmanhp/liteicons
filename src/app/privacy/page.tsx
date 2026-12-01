import type { Metadata } from "next";
import { ProsePage } from "@/components/prose-page";

export const metadata: Metadata = {
  title: "Privacy & cookies",
  description: "Lite Icons uses no cookies and no advertising trackers. It counts anonymous page views and page speed with Vercel, without identifying you.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <ProsePage
      eyebrow="Legal"
      title="Privacy & cookies"
      intro={<p>Lite Icons uses no cookies and no advertising trackers, and it has no accounts. It counts anonymous page views, page speed and icon actions so we can improve the site. You don’t need to accept anything to use it.</p>}
      updated="December 1, 2026"
      toc={[
        { id: "data", label: "What we collect" },
        { id: "analytics", label: "Analytics" },
        { id: "counts", label: "Usage counts" },
        { id: "cookies", label: "Cookies & storage" },
        { id: "hosting", label: "Hosting" },
        { id: "support", label: "Support link" },
        { id: "rights", label: "Your rights" },
        { id: "changes", label: "Changes" },
      ]}
    >
      <h2 id="data">What we collect</h2>
      <p>
        Nothing that identifies you. The site has no sign-up and no forms. Your searches, filters and bundle stay in
        your browser. We only keep anonymous totals: page views and page speed, and counts of icon actions (for
        example “Heart was copied 12 times”), all described below.
      </p>

      <h2 id="analytics">Analytics</h2>
      <p>
        We use <a href="https://vercel.com/docs/analytics/privacy-policy">Vercel Web Analytics</a> to count page views
        and <a href="https://vercel.com/docs/speed-insights/privacy-policy">Vercel Speed Insights</a> to measure how fast
        pages load (Core Web Vitals). Both are cookieless and don’t follow you across sites. They record the page you
        visit, the referring site, your country, and your browser, operating system and device type. Visitors are
        counted with a hash of the request that changes every day, so you can’t be recognized later and no profile is
        built. We only see totals.
      </p>

      <h2 id="counts">Usage counts</h2>
      <p>
        To learn which icons are useful, the site counts a few actions: copying or downloading an icon, adding it to a
        bundle, downloading a bundle or <em>Download all</em>, and searches that found no icon. Each count only holds
        the icon, its style, the Download all version, the bundle size or the search words (lowercased, at most 40
        characters). Nothing about you is stored: no cookie, no ID, no account.
      </p>
      <p>
        Your IP address is used for a moment, scrambled with a daily value, only to stop floods of fake counts, and
        that check is erased after two minutes. The counts are stored with{" "}
        <a href="https://upstash.com/trust/privacy.pdf">Upstash</a> (Redis) and only the site author can see them. If
        your browser sends <strong>Do Not Track</strong> or <strong>Global Privacy Control</strong>, nothing is counted.
      </p>

      <h2 id="cookies">Cookies & storage</h2>
      <p>
        We set <strong>no cookies</strong>. That is why there is no cookie banner. The site uses your browser’s local
        storage for these two things:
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
          <tr>
            <td>
              <code>lite-icons-bundle</code>
            </td>
            <td>The icons you added to your bundle, with their style and color. Never sent to us.</td>
            <td>You clear the bundle or site data</td>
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

      <h2 id="support">Support link</h2>
      <p>
        <strong>Support this</strong> opens PayPal in a new tab. Any payment happens on PayPal, under{" "}
        <a href="https://www.paypal.com/myaccount/privacy/privacyhub">PayPal’s privacy policy</a>. This site never sees
        or stores payment details.
      </p>

      <h2 id="rights">Your rights</h2>
      <p>
        Because we don’t store personal data, there is nothing for us to export or delete. You can clear the theme
        setting and your bundle at any time by clearing this site’s data in your browser.
      </p>

      <h2 id="changes">Changes</h2>
      <p>
        If we add anything that uses cookies or collects more data, we will update this page first and ask for consent
        where the law requires it.
      </p>
    </ProsePage>
  );
}
