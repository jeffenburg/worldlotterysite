import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono, Bricolage_Grotesque } from "next/font/google";
import "@/app/globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { JackpotTicker } from "@/components/jackpot-ticker";
import { getLotteries, getPages, getPosts } from "@/lib/api";
import { guidePages } from "@/lib/content";
import { SITE_NAME, SITE_URL, TITLE_SUFFIX } from "@/lib/site";
import { OPEN_GRAPH_LOCALE, type Locale } from "@/lib/i18n";
import { messages } from "@/lib/messages";
import { siteStructuredData } from "@/lib/structured-data";
import { JsonLd } from "@/components/json-ld";
import { PlayLinkMark } from "@/components/play-link-mark";
import { VisitTracking } from "@/components/visit-tracking";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: "variable",
  axes: ["opsz", "wdth"],
});

// Tints the phone browser bar to match the header.
export const siteViewport: Viewport = {
  themeColor: "#e11d48",
};

export const siteMetadata = (locale: Locale): Metadata => ({
  metadataBase: new URL(SITE_URL),
  openGraph: { siteName: SITE_NAME, type: "website", locale: OPEN_GRAPH_LOCALE[locale] },
  title: { default: messages(locale).site.title, template: `%s${TITLE_SUFFIX}` },
  description: messages(locale).site.description,
});

// The whole document around a page: fonts, header, jackpot ticker and footer. Each language has its
// own root layout (app/(en)/layout.tsx, app/es/layout.tsx) so that <html lang> is right.
export async function SiteShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const [lotteries, pages, posts] = await Promise.all([
    getLotteries(locale),
    getPages(),
    // News is only written in English.
    locale === "en" ? getPosts() : [],
  ]);

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} ${bricolage.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <PlayLinkMark />
        <JsonLd data={siteStructuredData()} />
        <SiteHeader locale={locale} />
        <JackpotTicker lotteries={lotteries} locale={locale} />
        <main className="flex-1">{children}</main>
        <SiteFooter lotteries={lotteries} pages={guidePages(pages, locale)} posts={posts} locale={locale} />
        <VisitTracking />
      </body>
    </html>
  );
}
