// Public address of the site. Used for canonical URLs, the sitemap and robots.txt.
// The bare domain redirects to www on Vercel, so www is the canonical host.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.worldlotterysite.com').replace(/\/$/, '')

export const SITE_NAME = 'World Lottery Site'
