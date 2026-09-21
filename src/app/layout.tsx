import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AccountSignIn, SiteFooter, SiteHeader } from "@/design/site-chrome";
import { LEGAL_LINKS, siteHref } from "@/design/sites";
import "@/design/tokens.css";
import "@/design/base.css";

export const metadata: Metadata = {
  title: "SpeechRelay Status",
  description: "Component status for the SpeechRelay service.",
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
