import type { Metadata } from "next";
import Link from "next/link";
import { Fraunces, Inter } from "next/font/google";
import { Providers } from "./providers";
import { WatchlistLink } from "@/components/watchlist-link";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Provenance · Art valuation explorer", template: "%s · Provenance" },
  description: "Demo Next.js app: browse a fictional art catalogue with model valuations, estimate ranges and price history.",
  metadataBase: new URL("https://provenance.v3d1.com"),
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Provenance",
    title: "Provenance · Art valuation explorer",
    description: "Demo Next.js app: browse a fictional art catalogue with model valuations, estimate ranges and price history.",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Provenance home page with market snapshot" }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og-image.jpg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <Providers>
          <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded focus:bg-surface focus:px-3 focus:py-2">
            Skip to content
          </a>
          <header className="sticky top-0 z-20 border-b border-line bg-canvas/85 backdrop-blur">
            <nav aria-label="Main" className="mx-auto flex max-w-6xl items-center gap-6 px-5 py-4">
              <Link href="/" className="font-display text-xl font-semibold tracking-tight">
                Provenance
              </Link>
              <Link href="/artworks" className="text-sm text-muted hover:text-ink">
                Explore
              </Link>
              <div className="ml-auto">
                <WatchlistLink />
              </div>
            </nav>
          </header>
          <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-5 py-10">
            {children}
          </main>
          <footer className="border-t border-line">
            <p className="mx-auto max-w-6xl px-5 py-6 text-xs text-muted">
              Demo project by Steven Arias. Artists, works, prices and auction houses are fictional and generated from a fixed seed.
            </p>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
