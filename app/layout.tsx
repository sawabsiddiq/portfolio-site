import type { Metadata } from "next";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import { Nunito } from "next/font/google";
import { site } from "@/data/site";
import { modeScript } from "@/lib/mode";
import homepage from "@/data/homepage.json";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: "variable",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: homepage.title,
    template: `%s — ${site.displayName}`,
  },
  description: homepage.description,
  applicationName: site.displayName,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  publisher: site.name,
  category: "technology",
  formatDetection: { email: false, telephone: false, address: false },
  openGraph: {
    title: homepage.title,
    description: homepage.description,
    url: site.url,
    siteName: site.displayName,
    locale: "en_US",
    type: "website",
    images: [
      {
        url: site.ogImage,
        width: 1200,
        height: 630,
        alt: `${site.displayName} — Applied AI Engineer in Dubai`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: homepage.title,
    description: homepage.description,
    images: [site.ogImage],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={nunito.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: modeScript }} />
        <noscript>
          <style>{".mode{display:none!important}"}</style>
        </noscript>
      </head>
      <body>
        <a href="#main" className="skip">
          Skip to content
        </a>
        {children}
        {/* Google Analytics 4 — loaded after hydration so it never competes
            with the first view for the main thread. SPA route changes are
            captured by GA4 Enhanced Measurement (history events). */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-72R06EBCZS"
          strategy="afterInteractive"
        />
        <Script id="ga4-init" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-72R06EBCZS');`}
        </Script>
        {/* Vercel Web Analytics: cookieless page views, shown in the project's
            Analytics tab. Needs Web Analytics enabled in Vercel. */}
        <Analytics />
      </body>
    </html>
  );
}
