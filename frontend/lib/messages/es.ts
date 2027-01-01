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
    firstDraw: (numbers) => `Primer sorteo del mismo día: ${numbers}`,
    bonusNumber: 'Número adicional',
    history: 'Historial',
    trends: 'Tendencias',
    breadcrumb: 'Ruta de navegación',
    onThisPage: 'En esta página',
    currentJackpots: 'Premios mayores actuales',
    resultsFor: (name) => `Resultados de ${name}`,
    play: (name) => `Jugar a ${name}`,
    playShort: 'Jugar',
    lotteryCount: (n) => `${n} ${n === 1 ? 'lotería' : 'loterías'}`,
  },

  footer: {
    countries: 'Países',
    allLotteries: 'Ver todas las loterías',
    tools: 'Herramientas',
    hotCold: (name) => `Números calientes y fríos de ${name}`,
    jackpots: 'Premios mayores más grandes',
    drawTimes: 'Horarios de sorteos',
    tax: 'Calculadora de impuestos',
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

  guide: {
    kicker: 'Guía',
    minutes: (n) => `${n} min de lectura`,
    updated: (date) => `Actualizada el ${date}`,
    sections: 'En esta guía',
    jackpot: 'Premio mayor',
    drawn: (times, zone) => `Sorteos: ${times} (${zone})`,
    daysAt: (days, time) => `${days}, ${time}`,
    odds: (odds) => `Probabilidad del premio mayor: 1 en ${odds}`,
    about: (name) => `Más sobre ${name}`,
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
    allDrawTimes: 'Todos los horarios',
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
    more: 'Más loterías',
    stickyName: (name) => `Premio mayor de ${name}`,
    resultsHeading: (name) => `${name}: resultados y próximo sorteo`,
    drawBefore: (date) => `Sorteo anterior: ${date}`,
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

  prizes: {
    title: 'Premios y ganadores',
    match: 'Aciertos',
    winners: 'Ganadores',
    prize: 'Premio por ganador',
    tier: (main, chance) =>
      main === 0 ? 'Número Chance, solo o con 1 número' : `${main} números${chance ? ' + Chance' : ''}`,
    noWinner: 'Ninguno',
    second: 'Segundo sorteo',
    secondText: 'Es un extra opcional en el mismo boleto. Usa tus cinco números principales, sin el número Chance.',
    secondShort: 'Segundo sorteo',
    codes: (n, amount) => `${n} códigos Loto ganadores, ${amount} cada uno`,
    source: 'Datos oficiales de',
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
    seeAll: (name) => `Ver todos los números de ${name}, contados durante varios años`,
  },

  jackpots: {
    metaTitle: 'Los premios mayores de lotería más grandes hoy',
    metaDescription: (list) => `Los premios mayores más grandes de hoy: ${list}. Mira cuántos sorteos llevan acumulando, cuándo se ganaron por última vez y su probabilidad.`,
    crumb: 'Premios mayores más grandes',
    heading: ['Los premios mayores ', 'más grandes hoy'],
    intro: 'Todos los premios mayores que seguimos, ordenados por su valor en dólares, con el tiempo que llevan creciendo y lo difícil que es ganarlos.',
    top: (name, amount) => `${name} va en cabeza con ${amount}.`,
    list: { title: 'La clasificación', description: 'Las cantidades son los premios mayores anunciados. El valor en dólares es aproximado.' },
    about: (usd) => `unos ${usd}`,
    odds: (odds) => `Probabilidad: 1 entre ${odds}`,
    rolled: (n, atLeast) => `${atLeast ? 'Al menos ' : ''}${n} ${n === 1 ? 'sorteo' : 'sorteos'} sin ganador`,
    lastWon: (amount, date) => `Último premio ganado: ${amount}, el ${date}`,
    fresh: { title: 'Los que se ganaron hace menos', description: 'Acaban de empezar de nuevo, así que por ahora sus premios son pequeños.' },
    value: {
      title: '¿Premio enorme o mejor probabilidad?',
      text: (big, bigOdds, small, smallOdds, times) =>
        `Los premios más grandes suelen ser los más difíciles de ganar. En ${big} la probabilidad es de 1 entre ${bigOdds}; en ${small}, de 1 entre ${smallOdds}, es decir, su premio mayor es ${times} veces más fácil de ganar.`,
    },
    how: {
      title: 'Cómo contamos los sorteos sin ganador',
      text: 'Cuando nadie gana, el siguiente premio mayor es más grande. Cuando alguien gana, vuelve a bajar. Comparamos el premio de cada sorteo para encontrar la última bajada. Nuestros datos empiezan en septiembre de 2026, así que las rachas más largas aparecen como “al menos”. No mostramos la cuenta en los premios que no crecen así.',
    },
    faqTitle: 'Preguntas sobre los premios mayores',
    faq: {
      biggest: { question: '¿Cuál es el premio mayor de lotería más grande ahora mismo?', answer: (name, amount, second, secondAmount) => `${name}, con ${amount}. Le sigue ${second}, con ${secondAmount}.` },
      won: {
        question: (name) => `¿Ya se ganó el premio mayor de ${name}?`,
        yes: (amount, date, next) => `Sí. En el último sorteo, el ${date}, había un premio mayor de ${amount} y se ganó. El próximo es de ${next}.`,
        no: (n, atLeast, next, last) => `No en el último sorteo. Lleva ${atLeast ? 'al menos ' : ''}${n} ${n === 1 ? 'sorteo' : 'sorteos'} sin ganador y ahora es de ${next}.${last ? ` ${last}.` : ''}`,
      },
    },
    links: { times: '¿Cuándo se sortea cada lotería?', tax: '¿Cuánto te quedaría después de impuestos?' },
  },

  drawTimes: {
    metaTitle: 'Horarios de sorteos de lotería en tu hora local',
    metaDescription: '¿A qué hora es el sorteo donde vives? Powerball, Mega Millions, EuroMillones y más, en tu propia zona horaria y empezando por los sorteos de hoy.',
    crumb: 'Horarios de sorteos',
    heading: ['Horarios de sorteos ', 'en tu hora local'],
    intro: 'Todas las loterías que seguimos, en el orden en que se sortean. Las horas se ajustan a tu reloj, o puedes elegir otro lugar.',
    schedule: { title: 'Próximos sorteos' },
    big: { title: 'Los grandes sorteos en cada país', description: 'El día puede cambiar con la zona horaria. Un sorteo del sábado por la noche en Nueva York ya es domingo en Madrid.' },
    lottery: 'Lotería',
    daysAt: (days, time) => `${days}, ${time}`,
    places: [
      ['México (centro)', 'America/Mexico_City'],
      ['Colombia y Perú', 'America/Bogota'],
      ['Argentina', 'America/Argentina/Buenos_Aires'],
      ['Nueva York', 'America/New_York'],
      ['España', 'Europe/Madrid'],
    ],
    note: 'Las horas son las de la próxima semana, según las publica theLotter, así que una transmisión puede empezar unos minutos antes o después. La venta de boletos cierra antes del sorteo. Los días festivos pueden mover un sorteo a otra fecha.',
    faqTitle: 'Preguntas sobre los horarios',
    faq: {
      where: { question: (name, place) => `¿A qué hora es el sorteo de ${name} en ${place}?`, answer: (name, times, place) => `En ${place}, los sorteos de ${name} de esta semana son: ${times}.` },
      asked: [
        ['usa-powerball', 'México', 'America/Mexico_City'],
        ['usa-mega-millions', 'México', 'America/Mexico_City'],
        ['usa-powerball', 'Colombia', 'America/Bogota'],
        ['euromillions', 'Argentina', 'America/Argentina/Buenos_Aires'],
      ],
      change: {
        question: '¿Por qué cambian los horarios durante el año?',
        answer: 'No todos los países cambian la hora, ni lo hacen en las mismas fechas. Estados Unidos adelanta y atrasa el reloj en marzo y noviembre, y Europa lo hace con unas semanas de diferencia. En la mayor parte de México, Colombia, Perú y Argentina la hora no cambia, así que allí los sorteos de Estados Unidos se mueven una hora. Esta página lo calcula para cada sorteo.',
      },
    },
  },

  tax: {
    metaTitle: 'Calculadora de impuestos de lotería',
    metaDescription: 'Calcula cuánto queda de un premio de lotería después de impuestos: Powerball, Mega Millions, EuroMillones, La Primitiva, SuperEnalotto y más.',
    crumb: 'Calculadora de impuestos',
    heading: ['Calculadora de impuestos: ', '¿cuánto te quedaría?'],
    intro: 'Pueden contar dos países: donde se vende el boleto y donde vives. Elige los dos para ver cuánto te llegaría.',
    table: {
      title: 'Lo que queda de un premio de 1 millón',
      description: 'Según dónde se vende el boleto y antes de los impuestos de tu país. En los boletos de Estados Unidos, es un premio en efectivo que gana alguien que vive en el extranjero, sin contar el impuesto estatal.',
      soldIn: 'Boleto vendido en',
      rule: 'Regla',
      left: 'Te pagan',
      none: 'El premio no paga impuestos',
      above: (rate, amount) => `${rate} de lo que pase de ${amount}`,
      all: (rate) => `${rate} del premio`,
    },
    home: {
      title: 'Impuestos donde vives',
      items: [
        ['Reino Unido', 'Los premios de lotería no pagan impuestos, tampoco los extranjeros. Los intereses que genere después ese dinero sí.'],
        ['Irlanda', 'Los premios de lotería no pagan el impuesto sobre ganancias de capital, y los de EuroMillones no pagan impuestos.'],
        ['Australia', 'No hace falta declarar un premio de una lotería normal.'],
        ['Canadá', 'Los premios no pagan impuestos, pero por eso mismo no puedes compensar lo que retiene Estados Unidos.'],
        ['Nueva Zelanda', 'Ganar la lotería no suele contar como ingreso. Si el premio es grande y viene del extranjero, consulta antes con un contador.'],
        ['Otros países', 'No hemos confirmado las reglas, así que la calculadora llega solo hasta lo que te paga la lotería. En muchos países de Latinoamérica los premios pagan impuestos.'],
      ],
    },
    faqTitle: 'Preguntas sobre los impuestos',
    faqs: [
      { question: '¿Cuánto retiene Estados Unidos si gano Powerball desde otro país?', answer: 'Lo normal es que retenga el 30% antes de pagarte. Algunos países tienen un tratado fiscal que permite recuperarlo presentando una declaración en Estados Unidos. Además, algunos estados cobran su propio impuesto.' },
      { question: '¿Cuánto se paga de impuestos por un premio en España?', answer: 'Los primeros €40,000 están libres de impuestos y se retiene el 20% de lo que pase de esa cantidad. Vale para La Primitiva, El Gordo, BonoLoto y los boletos de EuroMillones y EuroJackpot vendidos en España.' },
      { question: '¿Por qué un premio mayor de Estados Unidos vale menos de lo anunciado?', answer: 'La cantidad anunciada es la suma de 30 pagos anuales. La mayoría elige cobrar de una vez el valor en efectivo. En el premio mayor de Powerball de $113 millones del 26 de diciembre de 2026, eran $47.5 millones.' },
      { question: '¿Cuánto se paga por un premio de SuperEnalotto?', answer: 'Italia retiene el 20% de lo que pase de €500 antes de pagarte. El premio mayor es la cantidad real en efectivo, no una serie de pagos.' },
    ],
    sources: 'Fuentes:',
    disclaimer: 'Última revisión: 26 de diciembre de 2026. Es información general, no asesoría fiscal. Las reglas cambian y dependen de tu situación, así que consulta con un asesor antes de actuar ante un premio real.',
  },

  hotCold: {
    metaTitle: (name) => `Números calientes y fríos de ${name}`,
    metaDescription: (name, extra, hot, cold, total, date) =>
      `Los números de ${name} que más salen: ${hot}${extra ? ` y ${extra}` : ''}. Los que menos: ${cold}. Datos de ${total} sorteos hasta el ${date}.`,
    crumb: 'Números calientes y fríos',
    heading: (name) => `Números calientes y fríos de ${name}`,
    hottest: 'Más calientes',
    coldest: 'Más fríos',
    lastCounted: 'Último sorteo contado:',
    onDate: (date) => `del ${date}`,
    main: {
      title: 'Números principales más calientes y más fríos',
      description: (n) => `Si todos los números salieran con la misma frecuencia, cada uno habría salido unas ${n} veces.`,
    },
    mostDrawn: 'Los que más salen',
    leastDrawn: 'Los que menos salen',
    recent: { title: 'Racha reciente', description: 'Lo que ha salido últimamente y lo que lleva tiempo sin aparecer.' },
    hotInLast: (n) => `Calientes en los últimos ${n} sorteos`,
    longest: 'Más tiempo sin salir',
    times: (n) => `${n} ${n === 1 ? 'vez' : 'veces'}`,
    missed: (n) => `${n} sorteos sin salir`,
    luck: {
      title: '¿Tiene algo de especial el número más caliente?',
      text: (n, count, expected, low, high, inRange, pool) =>
        `El ${n} ha salido ${count} veces, cuando lo esperado eran unas ${expected}. Parece mucha diferencia, pero cierta variación es normal. Por puro azar, unos dos tercios de los números deberían haber salido entre ${low} y ${high} veces, y ${inRange} de los ${pool} están en ese rango.`,
    },
    every: { title: (name) => `Todos los números de ${name}`, description: 'Cuántas veces ha salido cada bola y cuándo fue la última.' },
    mainTable: (pool) => `Números principales, del 1 al ${pool}`,
    extraTable: (extra, pool) => `${extra}, del 1 al ${pool}`,
    never: 'Aún no ha salido',
    source: 'Fuente:',
    faqTitle: () => 'Preguntas frecuentes sobre los números calientes y fríos',
    latestResults: (name) => `Últimos resultados de ${name}`,
    howItWorks: (name) => `Cómo funciona ${name}`,
    others: 'Más números calientes y fríos:',
    faq: {
      common: {
        question: (name) => `¿Cuáles son los números que más salen en ${name}?`,
        answer: (since, list) => `Desde el ${since}, los números principales que más han salido son ${list}.`,
      },
      rare: {
        question: (name) => `¿Cuáles son los números que menos salen en ${name}?`,
        answer: (list) => `Los números principales que menos han salido son ${list}.`,
      },
      overdue: {
        question: (name) => `¿Qué número de ${name} lleva más tiempo sin salir?`,
        answer: (main, draws) => `Entre los números principales, el ${main}, con ${draws} sorteos sin salir.`,
      },
      chances: {
        question: '¿Jugar números calientes o fríos mejora tus probabilidades?',
        answer: (odds) =>
          `No. Cada sorteo es aleatorio y las bolas no tienen memoria, así que todos los números tienen siempre la misma probabilidad. La probabilidad de ganar el premio mayor es de 1 entre ${odds}, elijas los números que elijas.`,
      },
    },
    games: {
      powerball: {
        name: 'Powerball',
        extra: {
          name: 'Powerball',
          title: 'Powerballs más calientes y más fríos',
          description: (expected) => `Lo esperado para cada uno de los 26 Powerballs es salir unas ${expected} veces.`,
          most: (n, count) => `El Powerball que más ha salido es el ${n}, con ${count} apariciones.`,
          least: (n, count) => `El Powerball que menos ha salido es el ${n}, con ${count} apariciones.`,
          overdue: (n, draws) => `Entre los Powerballs, el ${n}, con ${draws} sorteos.`,
        },
        intro: (total, from, to) =>
          `Cuántas veces ha salido cada número del Powerball de Estados Unidos en ${total} sorteos, del ${from} al ${to}. Se actualiza después de cada sorteo.`,
        key: 'Rojo es caliente y azul es frío. La bola dorada es el Powerball, que sale de su propio grupo de 26.',
        sourceLink: 'números ganadores de la Lotería de Nueva York en data.ny.gov',
        sourceAfter: ', más nuestros propios resultados para los sorteos más recientes. No se cuentan los sorteos de Double Play.',
        start: {
          question: '¿Por qué el conteo empieza en octubre de 2015?',
          answer:
            'Porque entonces Powerball adoptó su formato actual: cinco números principales del 1 al 69 y un Powerball del 1 al 26. Los sorteos anteriores usaban otros rangos, y mezclarlos haría que algunos números parecieran calientes o fríos sin serlo.',
        },
      },
      megaMillions: {
        name: 'Mega Millions',
        extra: {
          name: 'Mega Ball',
          title: 'Mega Balls más calientes y más frías',
          description: (expected, draws) =>
            `Datos de los ${draws} sorteos desde el 8 de abril de 2025, cuando se eliminó la bola 25. Lo esperado para cada una de las 24 restantes es salir unas ${expected} veces, así que una diferencia de pocos sorteos dice poco.`,
          most: (n, count) => `La Mega Ball que más ha salido desde abril de 2025 es la ${n}, con ${count} apariciones.`,
          least: (n, count) => `La Mega Ball que menos ha salido desde abril de 2025 es la ${n}, con ${count} apariciones.`,
          overdue: (n, draws) => `Entre las Mega Balls, la ${n}, con ${draws} sorteos.`,
        },
        intro: (total, from, to) =>
          `Cuántas veces ha salido cada número principal en ${total} sorteos de Mega Millions, del ${from} al ${to}. La Mega Ball se cuenta desde abril de 2025, cuando cambió su rango.`,
        key: 'Rojo es caliente y azul es frío. La bola dorada es la Mega Ball, que sale de su propio grupo de 24.',
        sourceLink: 'números ganadores de la Lotería de Nueva York en data.ny.gov',
        sourceAfter: ', más nuestros propios resultados para los sorteos más recientes.',
        start: {
          question: '¿Por qué los números principales y la Mega Ball se cuentan desde fechas distintas?',
          answer:
            'Los números principales van del 1 al 70 desde el 31 de octubre de 2017, así que todos los sorteos desde entonces son comparables. La Mega Ball iba del 1 al 25 hasta abril de 2025, cuando el boleto subió a $5 y el rango bajó a 24. Ahora cada Mega Ball sale un poco más a menudo, y sumar los datos antiguos no sería una comparación justa.',
        },
      },
      franceLoto: {
        name: 'Loto de Francia',
        extra: {
          name: 'Número Chance',
          title: 'Números Chance más calientes y más fríos',
          description: (expected) => `El Numéro Chance va del 1 al 10, así que lo esperado para cada uno es salir unas ${expected} veces.`,
          most: (n, count) => `El número Chance que más ha salido es el ${n}, con ${count} apariciones.`,
          least: (n, count) => `El número Chance que menos ha salido es el ${n}, con ${count} apariciones.`,
          overdue: (n, draws) => `Entre los números Chance, el ${n}, con ${draws} sorteos.`,
        },
        intro: (total, from, to) => `Cuántas veces ha salido cada número del Loto de Francia en ${total} sorteos, del ${from} al ${to}. Se actualiza después de cada sorteo de lunes, miércoles y sábado.`,
        key: 'Rojo es caliente y azul es frío. La bola dorada es el Numéro Chance, que sale de su propio grupo de 10.',
        sourceLink: 'resultados de Loto publicados por FDJ',
        sourceAfter: ', más nuestros propios resultados para los sorteos más recientes. No se cuenta el segundo sorteo, que tiene cinco números y ningún número Chance.',
        start: {
          question: '¿Por qué el conteo empieza en noviembre de 2019?',
          answer: 'Porque entonces FDJ renovó Loto y añadió un segundo sorteo cada noche. Solo contamos el sorteo principal desde esa fecha, así que todos los sorteos de esta página siguieron las mismas reglas.',
        },
      },
      otoslotto: {
        name: 'Otoslotto',
        intro: (total, _from, to) => `Hungría sortea cinco números de 90 desde 1957, y los hemos contado todos: ${total} sorteos hasta el ${to}.`,
        key: 'Rojo es caliente y azul es frío. Otoslotto no tiene bola adicional.',
        sourceLink: 'resultados de Otoslotto publicados por Szerencsejáték Zrt.',
        sourceAfter: ', más nuestros propios resultados para los sorteos más recientes.',
        start: {
          question: '¿Otoslotto siempre ha usado los mismos números?',
          answer: 'Sí. Todos los sorteos desde el primero, el 7 de marzo de 1957, han sido de cinco números del 1 al 90. Por eso se puede comparar todo el historial, sin dejar fuera ningún sorteo.',
        },
      },
    },
  },
}
