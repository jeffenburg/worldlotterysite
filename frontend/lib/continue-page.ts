import { buttonPage } from './button-page'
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

// Shown when a play link was opened without a click we saw. It's a form rather than a link, because crawlers
// follow links but rarely send forms.
export function continuePage(locale: Locale, referer: string | null): Response {
  const { back, ...text } = TEXT[locale]
  return buttonPage({ ...text, lang: locale, field: { name: 'from', value: referer ?? '' }, back: { href: locale === 'es' ? '/es' : '/', text: back } })
}
