import type { Metadata } from "next";
import { Manrope, Noto_Serif } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import "../../../globals.css";

const display = Noto_Serif({ subsets: ["latin"], variable: "--font-display-latin", display: "swap" });
const body = Manrope({ subsets: ["latin"], variable: "--font-body-latin", display: "swap" });

export const metadata: Metadata = { metadataBase: new URL("https://farisrashad.com"), referrer: "no-referrer" };

export default function DiagnosticLayout({ children }: { children: ReactNode }) {
  return <html lang="en" className={`${display.variable} ${body.variable}`}>
    <body><div className="relative isolate min-h-screen overflow-x-clip">
      <div className="site-ambient" aria-hidden="true" />
      <a className="skip-link" href="#main">Skip to practice</a>
      <header className="glass-panel mx-4 mt-3 flex items-center justify-between gap-3 rounded-lg px-4 py-3 md:mx-auto md:max-w-6xl">
        <p className="font-display text-lg font-semibold">IELTS with Faris</p><Link href="/en" className="button-tertiary">Main site</Link>
      </header>
      <main id="main">{children}</main>
    </div></body>
  </html>;
}
