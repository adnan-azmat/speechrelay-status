import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { AccountSignIn, SiteFooter, SiteHeader } from "@/design/site-chrome";
import { LEGAL_LINKS, siteHref } from "@/design/sites";
import "@/design/tokens.css";
import "@/design/base.css";

export const metadata: Metadata = {
  title: "SpeechRelay Status",
  description: "Component status for the SpeechRelay service.",
};

// The browser's own chrome and the platform's form and scrollbar colours:
// paper mode, whatever the system setting is. The value is --color-bg in
// src/design/tokens.css, and tests/viewport.test.ts fails if the two drift.
export const viewport: Viewport = {
  themeColor: "#f4f2ec",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {/* The dashboard is access rather than a product destination (#179),
            and a static page offers the route without claiming who you are. */}
        <SiteHeader
          current="status"
          account={<AccountSignIn href={`${siteHref("app")}/signin`} />}
        />
        <main id="main">{children}</main>
        <SiteFooter current="status" legalLinks={LEGAL_LINKS} />
      </body>
    </html>
  );
}
