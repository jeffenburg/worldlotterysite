import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { JackpotTicker } from "@/components/jackpot-ticker";
import { getLotteries, getPages, getPosts } from "@/lib/api";
import { guidePages } from "@/lib/content";
import { SITE_NAME, SITE_URL, TITLE_SUFFIX } from "@/lib/site";
import { siteStructuredData } from "@/lib/structured-data";
import { JsonLd } from "@/components/json-ld";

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

// Every page is cached and rebuilt in the background at most this often (seconds). It has to be a
// literal here; keep it in step with API_REVALIDATE_SECONDS in lib/api.ts.
export const revalidate = 300;

// Tints the phone browser bar to match the header.
export const viewport: Viewport = {
  themeColor: "#e11d48",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  openGraph: { siteName: SITE_NAME, type: "website", locale: "en_US" },
  title: {
    default: "World Lottery — Big Jackpots, Latest Results & Lottery News",
    template: `%s${TITLE_SUFFIX}`,
  },
  description:
    "Big jackpots, latest results, no nonsense. Track jackpots, winning numbers and draw dates for lotteries around the world.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [lotteries, pages, posts] = await Promise.all([getLotteries(), getPages(), getPosts()]);
  const guides = guidePages(pages);

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${bricolage.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <JsonLd data={siteStructuredData()} />
        <SiteHeader />
        <JackpotTicker lotteries={lotteries} />
        <main className="flex-1">{children}</main>
        <SiteFooter lotteries={lotteries} pages={guides} posts={posts} />
      </body>
    </html>
  );
}
