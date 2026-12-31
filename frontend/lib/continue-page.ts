import type { Locale } from './i18n'

const TEXT = {
  en: {
    title: 'Continue to theLotter',
    text: 'You’re leaving World Lottery for theLotter, where you can buy tickets.',
    button: 'Continue to theLotter',
    back: 'Back to World Lottery',
  },
  es: {
    title: 'Continuar a theLotter',
    text: 'Vas a salir de World Lottery para ir a theLotter, donde puedes comprar boletos.',
    button: 'Continuar a theLotter',
    back: 'Volver a World Lottery',
  },
}

const escape = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

// A small page with a button, shown when a play link was opened without a click we saw. It's a form rather than a
// link, because crawlers follow links but rarely send forms. It needs no JavaScript, and posts to its own address.
export function continuePage(locale: Locale, referer: string | null): Response {
  const t = TEXT[locale]
  const html = `<!doctype html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${t.title}</title>
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#fff7f8;color:#1f2937;font:17px/1.5 system-ui,sans-serif}
main{max-width:26rem;padding:2rem 1.5rem;text-align:center}
h1{margin:0 0 .5rem;font-size:1.6rem;line-height:1.2}
button{margin:1rem 0 1.5rem;padding:.9rem 1.8rem;border:0;border-radius:99px;background:#e11d48;color:#fff;font:inherit;font-weight:700;cursor:pointer}
button:hover{background:#be123c}
a{color:#be123c}
</style>
</head>
<body>
<main>
<h1>${t.title}</h1>
<p>${t.text}</p>
<form method="post"><input type="hidden" name="from" value="${escape(referer ?? '')}"><button>${t.button}</button></form>
<a href="${locale === 'es' ? '/es' : '/'}">${t.back}</a>
</main>
</body>
</html>`
  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' },
  })
}
