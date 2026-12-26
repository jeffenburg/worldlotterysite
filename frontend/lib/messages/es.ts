import type { Messages } from './en'

// Spanish, written for Latin America and US Spanish speakers: "premio mayor" for jackpot, "tú" throughout.
export const es: Messages = {
  site: {
    title: 'World Lottery: premios mayores y resultados de loterías',
    description:
      'Grandes premios mayores y resultados al día, sin rodeos. Consulta premios, números ganadores y fechas de sorteo de loterías de todo el mundo.',
  },

  common: {
    home: 'Inicio',
    lotteries: 'Loterías',
    results: 'Resultados',
    checkMyResults: 'Comprobar mis números',
    guides: 'Guías',
    news: 'Noticias',
    jackpot: 'Premio mayor',
    nextDraw: 'Próximo sorteo',
    allResults: 'Todos los resultados',
    viewAll: 'Ver todas',
    checkNumbers: 'Comprobar mis números',
    goldBalls: 'Las bolas doradas son números adicionales',
    bonusNumber: 'Número adicional',
    history: 'Historial',
    trends: 'Tendencias',
    breadcrumb: 'Ruta de navegación',
    onThisPage: 'En esta página',
    currentJackpots: 'Premios mayores actuales',
    resultsFor: (name) => `Resultados de ${name}`,
    play: (name) => `Jugar a ${name}`,
    lotteryCount: (n) => `${n} ${n === 1 ? 'lotería' : 'loterías'}`,
  },

  footer: {
    countries: 'Países',
    allLotteries: 'Ver todas las loterías',
    allGuides: 'Todas las guías',
    allNews: 'Todas las noticias',
    tagline: 'Sitio independiente de resultados e información.',
    disclaimer: 'Sin relación con ningún operador de loterías. Juega siempre con responsabilidad.',
    aboutNav: 'Sobre este sitio',
    about: 'Quiénes somos',
    money: 'Cómo ganamos dinero',
    privacy: 'Privacidad',
    responsible: 'Juego responsable',
    commission: 'Recibimos una comisión cuando compras boletos a través de nuestros enlaces a theLotter.',
  },

  notFound: {
    title: 'Ese número no salió',
    text: 'No encontramos la página que buscabas. Puede que haya cambiado de dirección o que nunca haya existido.',
    back: 'Volver al inicio',
  },

  home: {
    hero: ['Grandes premios.', 'Resultados al día.', 'Sin rodeos.'],
    heroText: 'Premios mayores, números ganadores y próximos sorteos de loterías de todo el mundo. Claro, rápido y al grano.',
    heroBiggest: 'Ver los premios más grandes',
    heroBrowse: 'Ver todas las loterías',
    board: 'Premios mayores',
    upForGrabs: 'en juego',
    seeAll: (n) => `Ver las ${n} loterías`,
    drawsToday: 'Sorteos en las próximas 24 horas',
    drawCount: (n) => `${n} ${n === 1 ? 'sorteo' : 'sorteos'}`,
    jackpotTba: 'Por anunciar',
    drawsIn: 'Faltan',
    biggest: { kicker: 'No te los pierdas', title: 'Los premios más grandes del momento', description: 'Las loterías con los premios mayores más altos hoy.' },
    latest: { kicker: 'Recién sorteados', title: 'Últimos resultados', description: 'Los números ganadores más recientes de loterías de todo el mundo.' },
    all: { kicker: 'Lista completa', title: 'Todas las loterías', description: 'Todas las loterías que seguimos, actualizadas con cada cambio de premio y cada sorteo.' },
    guides: { kicker: 'Juega con criterio', title: 'Guías de lotería', description: 'Explicaciones claras para entender los juegos en los que participas.' },
    empty: 'No hay datos de loterías en este momento. Vuelve pronto.',
  },

  card: {
    view: (name) => `Ver resultados y detalles de ${name}`,
    read: (name) => `Leer sobre ${name}`,
    written: 'Reglas, probabilidades y premios',
    readGuide: 'Leer la guía',
    rank: (n) => `N.º ${n}`,
    lastDraw: 'Último sorteo',
    comingSoon: 'Resultados próximamente',
    numbersPending: 'Números pendientes',
  },

  lotteries: {
    metaTitle: 'Todas las loterías del mundo',
    metaDescription:
      'Todas las loterías que seguimos, de Powerball y EuroMillones a SuperEnalotto y El Gordo, con premios mayores, fechas de sorteo y últimos resultados.',
    heading: ['Todas las loterías, ', 'en un solo lugar'],
    headingIn: 'Loterías: ',
    inCountries: (n) => ` en ${n} países`,
    intro: 'Premios mayores, próximos sorteos y últimos resultados de todo el mundo.',
    introCountry: (country) => `Premios mayores, próximos sorteos y últimos resultados de todas las loterías que seguimos en ${country}.`,
    totalAfter: 'en premios mayores en juego ahora mismo.',
    biggestHere: 'El más grande aquí',
    biggestNow: 'El más grande ahora',
    seeJackpot: 'Ver el premio',
    filter: 'Filtrar por país',
    allCountries: 'Todos los países',
    none: 'Todavía no hay loterías de este país.',
  },

  lottery: {
    notFound: 'Lotería no encontrada',
    metaTitle: (name) => `${name}: premio mayor, próximo sorteo y cómo jugar`,
    metaDescription: (name, where, jackpot, playable) =>
      `${name}${where}: ${jackpot ? `premio mayor de ${jackpot}, ` : 'premio mayor, '}próximo sorteo, cómo se juega y últimos números ganadores.${playable ? ' Participa en línea.' : ''}`,
    currentJackpot: 'Premio mayor actual',
    playNow: (name) => `Jugar a ${name} ahora`,
    latestNumbers: 'Últimos números ganadores',
    drawJackpot: (amount) => `Premio mayor del sorteo: ${amount}`,
    recentResults: 'Resultados recientes',
    allResultsFor: (name) => `Todos los resultados de ${name}`,
    frequency: 'Frecuencia de los números',
    goodToKnow: 'Conviene saber',
    howItWorks: (name) => `Cómo funciona ${name}`,
    mainNumbers: 'Números principales',
    bonusNumbers: 'Números adicionales',
    country: 'País',
    explore: 'Sigue explorando',
    related: 'Otras loterías',
    stickyName: (name) => `Premio mayor de ${name}`,
  },

  stats: {
    howOften: (period) => `Cuántas veces ha salido cada número ${period}.`,
    period: (draws, since) => `en los ${draws} sorteos registrados${since ? ` desde el ${since}` : ''}`,
    notEnough: 'Todavía no hay suficientes sorteos para mostrar tendencias.',
    mostDrawnBonus: 'Números adicionales que más han salido',
    drawn: (n) => `${n} ${n === 1 ? 'vez' : 'veces'}`,
    share: (percent) => `${percent}% de los sorteos`,
  },

  results: {
    metaTitle: 'Resultados de loterías: números ganadores de hoy',
    metaDescription:
      'Últimos resultados y números ganadores de loterías de todo el mundo: Powerball, Mega Millions, EuroMillones, SuperEnalotto y más, tras cada sorteo.',
    heading: ['Últimos ', 'resultados'],
    intro: 'Números ganadores de todas las loterías que seguimos, del más reciente al más antiguo.',
    mostRecent: (date) => `Último sorteo: ${date}.`,
    none: 'No hay resultados en este momento. Vuelve pronto.',
    index: { kicker: 'A–Z', title: 'Resultados por lotería', description: 'Ve directo a la página de resultados de cada lotería.' },
  },

  lotteryResults: {
    notFound: 'Resultados no encontrados',
    metaTitle: (name) => `Resultados de ${name}: últimos números ganadores`,
    metaTitles: {},
    metaDescription: (name, where, numbers, date) =>
      `Último resultado de ${name}${where}: ${numbers}, sorteo del ${date}. Sorteos anteriores, premios y próximo sorteo.`,
    metaDescriptionEmpty: (name, where) =>
      `Resultados de ${name}${where}: números ganadores, premios mayores y próximos sorteos, actualizados después de cada sorteo.`,
    latest: 'Último resultado',
    drawJackpot: 'Premio mayor de este sorteo:',
    none: (name) => `Todavía no hay resultados de ${name}. Vuelve después del próximo sorteo.`,
    nextJackpot: (amount) => `premio mayor de ${amount}`,
    check: {
      kicker: '¿Ganaste?',
      title: (name) => `Comprueba tus números de ${name}`,
      description: (name) => `Escribe tus números y verás todos los sorteos de ${name} en los que acertaste, empezando por los mejores.`,
      open: 'Abrir el comprobador completo',
    },
    previous: (name) => `Resultados anteriores de ${name}`,
    mostDrawn: (name) => `Números que más salen en ${name}`,
    hotCold: 'Todos los números calientes y fríos',
    about: (name) => `Sobre los resultados de ${name}`,
    aboutText: (name, country) =>
      `Publicamos aquí los números ganadores de ${name} poco después de cada sorteo${country ? `, junto con los resultados de otras loterías de ${country} y del resto del mundo` : ''}.`,
    aboutLatest: (name, numbers, date) => `El resultado más reciente de ${name} fue ${numbers}, en el sorteo del ${date}.`,
    aboutNext: (name, date, time, jackpot) => `El próximo sorteo de ${name} es el ${date}, ${time}${jackpot ? `, con un premio mayor estimado de ${jackpot}` : ''}.`,
    more: (name) => `Más sobre ${name}`,
    others: { kicker: 'Sigue comprobando', title: 'Más resultados de loterías' },
  },

  checker: {
    metaTitle: 'Comprobar números de lotería: comprobador gratis',
    metaDescription:
      'Comprueba tus números en sorteos anteriores de Powerball, EuroMillones, SuperEnalotto y más. Verás todos tus aciertos, empezando por los mejores.',
    heading: ['Comprueba tus ', 'números'],
    intro: 'Elige tu lotería, escribe tus números y mira en qué sorteos acertaste, empezando por los mejores.',
    unknown: 'No tenemos resultados de esa lotería. Elige otra arriba.',
    disclaimer:
      'Aquí ves qué números coincidieron. Las reglas de premios cambian de una lotería a otra, así que confirma siempre un premio con el operador oficial.',
    latestResults: (name) => `Últimos resultados de ${name}`,
    checked: (draws, name, since) =>
      `Comparado con ${draws} ${draws === 1 ? 'sorteo' : 'sorteos'} de ${name}${since ? ` desde el ${since}` : ''}.`,
    best: 'Tu mejor resultado',
    bestOn: (match, date) => `${match}, ${date}`,
    matchesIn: (n) => `Aciertos en ${n} ${n === 1 ? 'sorteo' : 'sorteos'}.`,
    noMatches: 'Sin aciertos esta vez',
    noneCameUp: 'Ninguno de tus números salió.',
    noDraws: (name) => `Todavía no tenemos sorteos de ${name} para comparar.`,
    match: (main, extra, bonus) =>
      [
        `${main} ${main === 1 ? 'número' : 'números'}`,
        extra ? `${extra} ${extra === 1 ? 'adicional' : 'adicionales'}` : '',
        bonus ? (bonus === 1 ? 'bola extra' : `${bonus} bolas extra`) : '',
      ]
        .filter(Boolean)
        .join(' + '),
  },

  hotColdSummary: {
    and: 'y',
    extraNames: {
      'usa-powerball': 'Powerball',
      'usa-mega-millions': 'Mega Ball',
      euromillions: 'número Estrella',
      eurojackpot: 'Euronúmero',
      'spain-el-gordo': 'número clave',
    },
    extraName: 'número adicional',
    intro: (draws, name, from, to) =>
      `Según los <strong>${draws} sorteos de ${name}</strong> de nuestro archivo (del ${from} al ${to}), con datos que se actualizan solos después de cada sorteo:`,
    hottest: (list, n, count) =>
      n === 1
        ? `El número principal más caliente es el ${list}, que ha salido ${count} ${count === 1 ? 'vez' : 'veces'}.`
        : `Los números principales más calientes son ${list}, que han salido ${count} ${count === 1 ? 'vez' : 'veces'} cada uno.`,
    expected: (count) => `Por puro azar, lo esperado sería cerca de ${count} ${count === '1' ? 'vez' : 'veces'}.`,
    hottestExtra: (extra, list, n, count) =>
      n === 1
        ? `El ${extra} que más ha salido es el ${list}: ${count} ${count === 1 ? 'vez' : 'veces'}.`
        : `En cuanto al ${extra}, los que más han salido son ${list}: ${count} ${count === 1 ? 'vez' : 'veces'} cada uno.`,
    oneMissing: (list) => `Solo el ${list} no ha salido todavía.`,
    missing: (n, list, all) => `Hay ${n} números principales que todavía no han salido${all ? ': ' : ', entre ellos '}${list}.`,
    noneMissing: 'Todos los números principales ya han salido al menos una vez.',
    allPowerball: 'Ver todos los números de Powerball, contados desde 2015',
  },

  hotCold: {
    metaTitle: 'Números calientes y fríos de Powerball',
    metaDescription: (hot, hotRed, cold, total, date) =>
      `Los números de Powerball que más salen: ${hot} y Powerball ${hotRed}. Los que menos: ${cold}. Datos de ${total} sorteos hasta el ${date}.`,
    crumb: 'Números calientes y fríos',
    heading: 'Números calientes y fríos de Powerball',
    intro: (total, from, to) =>
      `Cuántas veces ha salido cada número del Powerball de Estados Unidos en ${total} sorteos, del ${from} al ${to}. Se actualiza después de cada sorteo.`,
    hottest: 'Más calientes',
    coldest: 'Más fríos',
    key: 'Rojo es caliente y azul es frío. La bola dorada es el Powerball, que sale de su propio grupo de 26.',
    lastCounted: 'Último sorteo contado:',
    onDate: (date) => `del ${date}`,
    main: {
      title: 'Números principales más calientes y más fríos',
      description: (n) => `Si todos los números salieran con la misma frecuencia, cada uno habría salido unas ${n} veces.`,
    },
    red: { title: 'Powerballs más calientes y más fríos', description: (n) => `Lo esperado para cada uno de los 26 Powerballs es salir unas ${n} veces.` },
    mostDrawn: 'Los que más salen',
    leastDrawn: 'Los que menos salen',
    recent: { title: 'Racha reciente', description: 'Lo que ha salido últimamente y lo que lleva tiempo sin aparecer.' },
    hotInLast: (n) => `Calientes en los últimos ${n} sorteos`,
    longest: 'Más tiempo sin salir',
    times: (n) => `${n} ${n === 1 ? 'vez' : 'veces'}`,
    missed: (n) => `${n} sorteos sin salir`,
    every: { title: 'Todos los números de Powerball', description: 'Cuántas veces ha salido cada bola y cuándo fue la última.' },
    mainTable: 'Números principales, del 1 al 69',
    redTable: 'Powerball, del 1 al 26',
    never: 'Aún no ha salido',
    source: 'Fuente:',
    sourceLink: 'números ganadores de la Lotería de Nueva York en data.ny.gov',
    sourceAfter: ', más nuestros propios resultados para los sorteos más recientes. No se cuentan los sorteos de Double Play.',
    faqTitle: 'Preguntas frecuentes sobre los números calientes y fríos',
    latestResults: 'Últimos resultados de Powerball',
    howItWorks: 'Cómo funciona Powerball',
    faq: {
      common: {
        question: '¿Cuáles son los números que más salen en Powerball?',
        answer: (since, list, red, count) =>
          `Desde el ${since}, los números principales que más han salido son ${list}. El Powerball que más ha salido es el ${red}, con ${count} apariciones.`,
      },
      rare: {
        question: '¿Cuáles son los números que menos salen en Powerball?',
        answer: (list, red, count) =>
          `Los números principales que menos han salido son ${list}. El Powerball que menos ha salido es el ${red}, con ${count} apariciones.`,
      },
      overdue: {
        question: '¿Qué número de Powerball lleva más tiempo sin salir?',
        answer: (main, mainDraws, red, redDraws) =>
          `Entre los números principales, el ${main}, con ${mainDraws} sorteos sin salir. Entre los Powerballs, el ${red}, con ${redDraws} sorteos.`,
      },
      chances: {
        question: '¿Jugar números calientes o fríos mejora tus probabilidades?',
        answer:
          'No. Cada sorteo es aleatorio y las bolas no tienen memoria, así que todos los números tienen siempre la misma probabilidad. La probabilidad de ganar el premio mayor es de 1 entre 292,201,338, elijas los números que elijas.',
      },
      start: {
        question: '¿Por qué el conteo empieza en octubre de 2015?',
        answer:
          'Porque entonces Powerball adoptó su formato actual: cinco números principales del 1 al 69 y un Powerball del 1 al 26. Los sorteos anteriores usaban otros rangos, y mezclarlos haría que algunos números parecieran calientes o fríos sin serlo.',
      },
    },
  },
}
