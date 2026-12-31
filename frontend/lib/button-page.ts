export interface ButtonPage {
  lang: string
  title: string
  text: string
  button: string
  // Sent along when the button is pressed.
  field: { name: string; value: string }
  back: { href: string; text: string }
}

const escape = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

// A small standalone page with one button, for route handlers. The button posts to the page's own address and
// needs no JavaScript.
export function buttonPage({ lang, title, text, button, field, back }: ButtonPage): Response {
  const html = `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${escape(title)}</title>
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
<h1>${escape(title)}</h1>
<p>${escape(text)}</p>
<form method="post"><input type="hidden" name="${field.name}" value="${escape(field.value)}"><button>${escape(button)}</button></form>
<a href="${back.href}">${escape(back.text)}</a>
</main>
</body>
</html>`
  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' },
  })
}
