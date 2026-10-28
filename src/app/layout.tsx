import type { Metadata, Viewport } from "next";
import { Inter, Instrument_Serif, Montserrat } from "next/font/google";
import { siteConfig } from "@/config/site";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Spotlight } from "@/components/effects/Spotlight";
import { Grain } from "@/components/effects/Grain";
import "./globals.css";

// Montserrat echoes the logo's geometric caps; Instrument Serif adds the editorial/cinematic accent.
const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — Theatre, Film, Art & Animation`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: siteConfig.name,
    description: siteConfig.description,
    url: siteConfig.url,
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${montserrat.variable} ${inter.variable} ${instrument.variable} h-full scroll-smooth antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <noscript>
          <style>{"[data-reveal],.reveal-fade{opacity:1!important;transform:none!important}"}</style>
        </noscript>
        <Header />
        {/* Cursor spotlight behind every page */}
        <Spotlight className="flex flex-1 flex-col">
          <main className="flex flex-1 flex-col">{children}</main>
        </Spotlight>
        <Footer />
        <Grain />
      </body>
    </html>
  );
}
