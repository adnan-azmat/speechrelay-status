import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteFooter, SiteHeader } from "@/design/site-chrome";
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
        <SiteHeader current="status" />
        <main id="main">{children}</main>
        <SiteFooter current="status" />
      </body>
    </html>
  );
}
