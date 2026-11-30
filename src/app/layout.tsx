import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "./globals.css";

const SITE_URL = "https://liteicons.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Lite Icons",
    template: "%s · Lite Icons",
  },
  description:
    "1,254 open icons in Solid, Stroke and Twotone, drawn on a 24px grid. Search, customize and copy as SVG or React.",
  openGraph: {
    title: "Lite Icons",
    description: "1,254 icons in three styles, drawn on a 24px grid.",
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
      <body className="min-h-dvh bg-bg text-fg antialiased">{children}</body>
    </html>
  );
}
