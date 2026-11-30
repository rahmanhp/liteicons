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

// Applies the saved or system theme before first paint to avoid a flash, and keeps the favicon in contrast
// with the theme: the dark logo on the light theme and the light logo on the dark theme. The favicon link is
// created here rather than rendered by React, so hydration can't add a second, stale one.
const themeScript = `(function(){var d=document.documentElement,l=document.createElement("link");l.rel="icon";l.type="image/svg+xml";document.head.appendChild(l);function f(){l.href=d.dataset.theme==="dark"?"/favicon-light.svg":"/favicon-dark.svg"}try{var t=localStorage.getItem("theme");if(!t)t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";d.dataset.theme=t}catch(e){}f();new MutationObserver(f).observe(d,{attributes:true,attributeFilter:["data-theme"]})})()`;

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
