import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import Link from "next/link";
import { Manrope, Noto_Serif } from "next/font/google";

import { siteConfig } from "@/config/site";

import "../globals.css";

// The IELTS area is English only and sits outside the nine site locales and the locale redirect.
// Student pages are private links: never indexed, and the link is never sent on as a referrer.
export const dynamic = "force-dynamic";

const displayLatin = Noto_Serif({ subsets: ["latin"], variable: "--font-display-latin", display: "swap" });
const bodyLatin = Manrope({ subsets: ["latin"], variable: "--font-body-latin", display: "swap" });

export const metadata: Metadata = {
  title: { default: "IELTS with Faris", template: "%s | IELTS with Faris" },
  description: "Private IELTS practice space for Faris Rashad's students.",
  robots: { index: false, follow: false, nocache: true },
  referrer: "no-referrer",
  metadataBase: new URL(siteConfig.siteUrl),
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function IeltsLayout({ children }: { children: ReactNode }) {
  return (
    <html className={`${displayLatin.variable} ${bodyLatin.variable}`} dir="ltr" lang="en">
      <body>
        <div className="relative isolate overflow-x-clip">
          <div aria-hidden="true" className="site-ambient" />
          <header className="px-3 pt-3 md:px-4 md:pt-4">
            <div className="glass-panel mx-auto flex w-full max-w-[64rem] items-center justify-between gap-3 rounded-lg px-4 py-3">
              <Link className="min-w-0" href="/ielts">
                <span className="block truncate font-display text-lg leading-tight text-primary">IELTS with Faris</span>
                <span className="block truncate text-[0.65rem] uppercase tracking-[0.14em] text-secondary/82">
                  {siteConfig.brandName}
                </span>
              </Link>
              <Link className="button-tertiary shrink-0" href="/en">
                Main site
              </Link>
            </div>
          </header>
          <main className="mx-auto w-full max-w-[64rem] px-3 pb-20 pt-6 md:px-4 md:pt-10">{children}</main>
        </div>
      </body>
    </html>
  );
}
