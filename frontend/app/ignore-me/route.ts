import { buttonPage } from '@/lib/button-page'
import { ignoreCookie, isIgnored } from '@/lib/ignore-me'

export const dynamic = 'force-dynamic'

// Linked from the admin's Visits and Clicks pages: switches counting off (or back on) for the browser it's
// opened in. It uses a cookie rather than an IP address, which changes and is shared by a whole household.
export function GET(request: Request) {
  const ignored = isIgnored(request)
  return buttonPage({
    lang: 'en',
    title: ignored ? 'This browser isn’t counted' : 'Don’t count this browser',
    text: ignored
      ? 'Your visits and clicks from this browser are left out of the admin. Play links still work.'
      : 'Leave your own visits and clicks from this browser out of the admin. Do this once in each browser you use, on your phone too.',
    button: ignored ? 'Count me again' : 'Stop counting me',
    field: { name: 'ignore', value: ignored ? '0' : '1' },
    back: { href: '/', text: 'Back to World Lottery' },
  })
}

export async function POST(request: Request) {
  const ignore = await request.formData().then((form) => form.get('ignore') === '1', () => false)
  return new Response(null, { status: 303, headers: { Location: '/ignore-me', 'Set-Cookie': ignoreCookie(ignore) } })
}
