import { SiteShell, siteMetadata, siteViewport } from '@/components/site-shell'

// Every page is cached and rebuilt in the background at most this often (seconds). It has to be a
// literal here; keep it in step with API_REVALIDATE_SECONDS in lib/api.ts.
export const revalidate = 300

export const viewport = siteViewport
export const metadata = siteMetadata('es')

export default function SpanishLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell locale="es">{children}</SiteShell>
}
