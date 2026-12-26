// Reads a request header, decoding the %-escapes the host uses for place names.
export function header(request: Request, name: string): string | null {
  const value = request.headers.get(name)
  if (!value) return null
  try {
    return decodeURIComponent(value)
  } catch {
    // A stray % (possible in a referer) must not break the request.
    return value
  }
}

// Where the visitor is and what they use. The location headers are filled in by Vercel (x-vercel-ip-*)
// or Cloudflare (cf-*); null elsewhere.
export function visitorDetails(request: Request) {
  return {
    ip: header(request, 'x-forwarded-for')?.split(',')[0].trim() ?? header(request, 'x-real-ip'),
    country: header(request, 'x-vercel-ip-country') ?? header(request, 'cf-ipcountry'),
    user_agent: header(request, 'user-agent'),
  }
}
