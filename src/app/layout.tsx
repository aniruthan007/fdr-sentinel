import type { Metadata, Viewport } from "next";
import { Noto_Sans, Noto_Sans_Display, Noto_Sans_Mono } from "next/font/google";
import { Providers } from "@/components/providers";
import { PrototypeBanner } from "@/components/prototype-banner";
import "./globals.css";

// One family throughout: Noto Sans covers Latin, Devanagari and the rupee sign. Other scripts load on demand.
const notoSans = Noto_Sans({ variable: "--font-noto-sans", subsets: ["latin"] });
const notoDisplay = Noto_Sans_Display({ variable: "--font-noto-display", subsets: ["latin"], axes: ["wdth"] });
const notoMono = Noto_Sans_Mono({ variable: "--font-noto-mono", subsets: ["latin"], preload: false });

export const metadata: Metadata = {
  title: { default: "Deposit Docket — Security Deposit & FDR Management Portal (Prototype)", template: "%s · Deposit Docket" },
  description:
    "Submit FDRs, check them against the receipt, track maturity and renewal, and process releases. SIH 2026 prototype for problem statement SIH26265 by Team MAVERICKS (SIH1277). Synthetic data; not connected to AICTE or any bank.",
  applicationName: "Deposit Docket",
  openGraph: {
    title: "Deposit Docket — every security deposit, accounted for until it is released",
    description: "Security deposit and FDR portal for problem statement SIH26265. SIH 2026 prototype by Team MAVERICKS (SIH1277) — synthetic data only.",
    type: "website",
    siteName: "Deposit Docket",
  },
  twitter: { card: "summary", title: "Deposit Docket", description: "Security Deposit & FDR Management Portal — SIH 2026 prototype, synthetic data only." },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0a2347" },
    { media: "(prefers-color-scheme: dark)", color: "#071a36" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={`${notoSans.variable} ${notoDisplay.variable} ${notoMono.variable}`} suppressHydrationWarning>
      <body className="flex h-dvh flex-col overflow-hidden antialiased">
        <a
          href="#main"
          className="sr-only z-50 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:absolute focus:top-2 focus:left-2"
        >
          Skip to content
        </a>
        <Providers>
          <PrototypeBanner />
          <div className="relative min-h-0 flex-1">{children}</div>
        </Providers>
      </body>
    </html>
  );
}
