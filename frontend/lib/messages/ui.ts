import type { Locale } from '@/lib/i18n'

// Words used by components that also run in the browser. Kept apart from the page text in en.ts and
// es.ts so visitors don't download that too.
const en = {
  tba: 'TBA',
  dateTba: 'Date TBA',
  today: 'Today',
  tomorrow: 'Tomorrow',
  inDays: (n: number) => `In ${n} days`,

  yourTime: 'Your time:',
  drawingNow: 'Drawing now · results soon',
  days: 'days',
  hrs: 'hrs',
  min: 'min',
  sec: 'sec',
  countdownLabel: (d: number, h: number, m: number, s: number) => `${d} days ${h} hours ${m} minutes ${s} seconds`,

  toggleMenu: 'Toggle menu',
  switchToLabel: 'Ver en español',

  nextDraw: 'Next draw',
  playNow: 'Play now',

  yourLottery: 'Your lottery',
  chooseLottery: 'Choose a lottery…',
  yourNumbers: (n: number) => `Your ${n} numbers`,
  yourExtra: (n: number) => `Your extra number${n === 1 ? '' : 's'}`,
  extraExamples: '(e.g. Powerball, Mega Ball, Lucky Stars)',
  numberLabel: (n: number) => `Number ${n}`,
  extraLabel: (n: number) => `Extra number ${n}`,
  leaveEmpty: 'Leave boxes empty to check fewer numbers.',
  checkNumbers: 'Check my numbers',
  errorNoLottery: 'Choose a lottery first.',
  errorNoNumbers: 'Enter at least one of your numbers.',
  errorRepeated: 'Each main number can only be used once.',
}

const es: typeof en = {
  tba: 'Por anunciar',
  dateTba: 'Fecha por anunciar',
  today: 'Hoy',
  tomorrow: 'Mañana',
  inDays: (n) => `En ${n} días`,

  yourTime: 'Tu hora:',
  drawingNow: 'Sorteo en curso · resultados pronto',
  days: 'días',
  hrs: 'h',
  min: 'min',
  sec: 's',
  countdownLabel: (d, h, m, s) => `${d} días ${h} horas ${m} minutos ${s} segundos`,

  toggleMenu: 'Abrir o cerrar el menú',
  switchToLabel: 'View in English',

  nextDraw: 'Próximo sorteo',
  playNow: 'Jugar ahora',

  yourLottery: 'Tu lotería',
  chooseLottery: 'Elige una lotería…',
  yourNumbers: (n) => `Tus ${n} números`,
  yourExtra: (n) => (n === 1 ? 'Tu número adicional' : 'Tus números adicionales'),
  extraExamples: '(p. ej., Powerball, Mega Ball, Estrellas)',
  numberLabel: (n) => `Número ${n}`,
  extraLabel: (n) => `Número adicional ${n}`,
  leaveEmpty: 'Deja casillas vacías si quieres comprobar menos números.',
  checkNumbers: 'Comprobar mis números',
  errorNoLottery: 'Primero elige una lotería.',
  errorNoNumbers: 'Escribe al menos uno de tus números.',
  errorRepeated: 'Cada número principal solo se puede usar una vez.',
}

export const ui = (locale: Locale) => (locale === 'es' ? es : en)
