import type { Metadata, Viewport } from "next";
import { Anton, Instrument_Sans } from "next/font/google";
import "./globals.css";
import MotionProvider from "@/components/MotionProvider";
import GlobalFx from "@/components/GlobalFx";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton", display: "swap" });
const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument", display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "IRONIX Assessment, Round 02: SEO audit and Pack Builder prototype by Tejas",
    template: "%s | IRONIX Round 02 by Tejas",
  },
  description:
    "Submission portal for the IRONIX web development assessment: an evidence-backed SEO and AI-search audit of ironix.in, a Shopify implementation plan, a Product JSON-LD snippet, and a working Pack Builder prototype.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    title: "IRONIX Round 02: The Forge Report",
    description: "Evidence-backed SEO audit of ironix.in and a working Pack Builder prototype.",
    images: [{ url: "/ironix/home-1440.png", width: 1440, height: 900, alt: "Screenshot of the ironix.in homepage, captured 7 Dec 2026" }],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0A",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${anton.variable} ${instrument.variable}`}>
      <body className="bg-forge text-bone antialiased">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <MotionProvider>{children}</MotionProvider>
        <GlobalFx />
      </body>
    </html>
  );
}
