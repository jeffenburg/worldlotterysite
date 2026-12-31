import { header } from './request'

const COOKIE = 'ignore_me'
// 400 days, the longest that browsers allow. Each visit starts it again.
const MAX_AGE = 400 * 24 * 60 * 60

// Whether this browser asked not to be counted, on /ignore-me. Only the site's owner is pointed there, so
// ordinary visitors never get this cookie.
export function isIgnored(request: Request): boolean {
  return (header(request, 'cookie') ?? '').split(';').some((cookie) => cookie.trim() === `${COOKIE}=1`)
}

export function ignoreCookie(ignore: boolean): string {
  return `${COOKIE}=${ignore ? 1 : 0}; Path=/; Max-Age=${ignore ? MAX_AGE : 0}; HttpOnly; Secure; SameSite=Lax`
}
