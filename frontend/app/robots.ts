import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

// /robots.txt — everything is crawlable except the /go/ affiliate redirects.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/go/' },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
