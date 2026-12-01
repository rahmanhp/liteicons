import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "@fontsource-variable/inter";
import "./globals.css";

import { SITE } from "@/lib/site";

const SITE_URL = SITE.url;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Lite Icons — 1,253 free SVG icons in three styles",
    template: "%s · Lite Icons",
  },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.author }],
  keywords: ["icons", "svg icons", "free icons", "react icons", "icon library", "stroke icons", "solid icons", "twotone icons"],
  alternates: { canonical: "/" },
  twitter: { card: "summary_large_image", title: "Lite Icons", description: SITE.description },
  // The favicon follows the device's color scheme (not the site's theme toggle), so it stays visible in the
  // browser's own tab bar: the dark logo on light systems, the light logo on dark ones.
  icons: {
    icon: [
      { url: "/favicon-light.svg", type: "image/svg+xml", media: "(prefers-color-scheme: dark)" },
      { url: "/favicon-dark.svg", type: "image/svg+xml", media: "(prefers-color-scheme: light)" },
    ],
  },
  // Set GOOGLE_SITE_VERIFICATION in Vercel to verify the site in Google Search Console.
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
  openGraph: {
    title: "Lite Icons",
    description: "1,253 icons in three styles, drawn on a 24px grid.",
    url: SITE_URL,
    siteName: "Lite Icons",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

// Applies the saved or system theme before first paint to avoid a flash.
const themeScript = `(function(){try{var t=localStorage.getItem("theme");if(!t)t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}})()`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh bg-bg text-fg antialiased">
        {children}
        {/* Cookieless, anonymous page views and Core Web Vitals (Vercel). See /privacy. */}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
