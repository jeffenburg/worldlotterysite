import type { NextConfig } from "next";

// Addresses from the old site, still linked from older CMS content and from other websites.
// They 404'd before these redirects, so none of them hides a live page. A trailing slash
// (/powerball/) is stripped first by Next.js, then the redirect below applies.
const OLD_SITE_REDIRECTS: Record<string, string> = {
  // Linked from CMS content on the homepage and lottery pages.
  "/top-lottery-jackpots": "/lotteries",
  "/buying-your-lottery-ticket-online": "/pages/how-to-play-the-lottery",
  "/megamillions": "/lotteries/usa-mega-millions",
  "/powerball": "/lotteries/usa-powerball",
  "/powerball-australia": "/lotteries/australian-powerball",
  "/south-africa-powerball": "/lotteries/south-africa-powerball",
  // Bare lottery names people (and other sites) are likely to use.
  "/mega-millions": "/lotteries/usa-mega-millions",
  "/euromillions": "/lotteries/euromillions",
  "/eurojackpot": "/lotteries/eurojackpot",
  "/superenalotto": "/lotteries/italy-superenalotto",
  "/el-gordo": "/lotteries/spain-el-gordo",
  "/la-primitiva": "/lotteries/spain-la-primitiva",
  "/lottery-results": "/results",
};

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: 'https', hostname: '*.supabase.co', pathname: '/storage/v1/object/public/**' }],
  },
  async redirects() {
    return Object.entries(OLD_SITE_REDIRECTS).map(([source, destination]) => ({ source, destination, permanent: true }));
  },
};

export default nextConfig;
