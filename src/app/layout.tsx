import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Newsreader } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const display = Newsreader({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-display-src" });
const body = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-body-src" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono-src" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Agro Monitor",
    images: [{ url: `${SITE_URL}/og.png`, width: 1200, height: 843, alt: "Mapa do Brasil por estado no Agro Monitor" }],
  },
  twitter: { card: "summary_large_image" },
  title: { default: "Agro Monitor - Brasil", template: "%s | Agro Monitor" },
  description:
    "Painel com dados públicos reais do agro do Brasil: rebanhos, lavouras, clima e mercado, por estado e município.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <SiteHeader />
        <main className="mx-auto max-w-6xl px-5 py-10">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
