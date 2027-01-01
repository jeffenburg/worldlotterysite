import type { HotColdKey } from '@/lib/draw-history'

// What differs from one hot and cold numbers page to the next.
export interface HotColdWords {
  name: string
  intro: (total: string, from: string, to: string) => string
  key: string
  // Only for lotteries with an extra ball drawn from its own set
  extra?: {
    name: string
    title: string
    description: (expected: number, draws: number) => string
    most: (n: number, count: number) => string
    least: (n: number, count: number) => string
    overdue: (n: number, draws: number) => string
  }
  sourceLink: string
  sourceAfter: string
  start: { question: string; answer: string }
}

// The site's English text, by page. es.ts has the same keys, and TypeScript fails the build if one is missing.
export const en = {
  site: {
    title: 'World Lottery — Big Jackpots, Latest Results & Lottery News',
    description: 'Big jackpots, latest results, no nonsense. Track jackpots, winning numbers and draw dates for lotteries around the world.',
  },

  common: {
    home: 'Home',
    lotteries: 'Lotteries',
    results: 'Results',
    checkMyResults: 'Check my results',
    guides: 'Guides',
    news: 'News',
    jackpot: 'Jackpot',
    nextDraw: 'Next draw',
    allResults: 'All results',
    viewAll: 'View all',
    checkNumbers: 'Check my numbers',
    goldBalls: 'Gold balls are bonus numbers',
    firstDraw: (numbers: string) => `First draw the same day: ${numbers}`,
    bonusNumber: 'Bonus number',
    history: 'History',
    trends: 'Trends',
    breadcrumb: 'Breadcrumb',
    onThisPage: 'On this page',
    currentJackpots: 'Current jackpots',
    resultsFor: (name: string) => `${name} results`,
    play: (name: string) => `Play ${name}`,
    playShort: 'Play',
    lotteryCount: (n: number) => `${n} ${n === 1 ? 'lottery' : 'lotteries'}`,
  },

  footer: {
    countries: 'Countries',
    allLotteries: 'View all lotteries',
    tools: 'Tools',
    hotCold: (name: string) => `${name} hot and cold numbers`,
    jackpots: 'Biggest jackpots right now',
    drawTimes: 'Draw times where you live',
    tax: 'Lottery tax calculator',
    allGuides: 'All guides',
    allNews: 'All news',
    tagline: 'Independent results & information site.',
    disclaimer: 'Not affiliated with any lottery operator. Always play responsibly.',
    aboutNav: 'About this site',
    about: 'About us',
    money: 'How we make money',
    privacy: 'Privacy',
    responsible: 'Play responsibly',
    commission: 'We earn a commission when you buy tickets through our links to theLotter.',
  },

  guide: {
    kicker: 'Guide',
    minutes: (n: number) => `${n} min read`,
    updated: (date: string) => `Updated ${date}`,
    sections: 'In this guide',
    jackpot: 'Jackpot',
    drawn: (times: string, zone: string) => `Drawn ${times} (${zone})`,
    daysAt: (days: string, time: string) => `${days} at ${time}`,
    odds: (odds: string) => `Jackpot odds 1 in ${odds}`,
    about: (name: string) => `About ${name}`,
  },

  notFound: {
    title: 'That draw didn’t come up',
    text: 'We couldn’t find the page you were looking for. It may have moved, or never existed.',
    back: 'Back to homepage',
  },

  home: {
    hero: ['Big jackpots.', 'Latest results.', 'No nonsense.'],
    heroText: 'Jackpots, winning numbers and next draw times for lotteries around the world. Clean, fast and to the point.',
    heroBiggest: 'See the biggest jackpots',
    heroBrowse: 'Browse all lotteries',
    board: 'Jackpot board',
    upForGrabs: 'up for grabs',
    seeAll: (n: number) => `See all ${n} lotteries`,
    drawsToday: 'Drawing in the next 24 hours',
    allDrawTimes: 'All draw times',
    jackpotTba: 'Jackpot TBA',
    drawsIn: 'Draws in',
    biggest: { kicker: "Don't miss out", title: 'Biggest jackpots right now', description: 'The lotteries with the most life-changing prizes on the table today.' },
    latest: { kicker: 'Fresh off the draw', title: 'Latest results', description: 'The most recent winning numbers from lotteries around the world.' },
    all: { kicker: 'Full lineup', title: 'All lotteries', description: 'Every lottery we track, updated as jackpots and draws change.' },
    guides: { kicker: 'Play smarter', title: 'Lottery guides', description: 'Straightforward, no-nonsense explainers to help you understand the games you play.' },
    empty: 'No lottery data available right now. Check back soon.',
  },

  card: {
    view: (name: string) => `View ${name} results and details`,
    read: (name: string) => `Read about ${name}`,
    written: 'Rules, odds and prizes',
    readGuide: 'Read the guide',
    rank: (n: number) => `No. ${n}`,
    lastDraw: 'Last draw',
    comingSoon: 'Results coming soon',
    numbersPending: 'Numbers pending',
  },

  lotteries: {
    metaTitle: 'All Lotteries',
    metaDescription:
      'Every lottery we track, from Powerball and EuroMillions to SuperEnalotto and El Gordo, with live jackpots, next draw dates and the latest results.',
    heading: ['Every lottery, ', 'one place'],
    headingIn: 'Lotteries in ',
    inCountries: (n: number) => ` in ${n} countries`,
    intro: 'Live jackpots, next draws and the latest results from around the world.',
    introCountry: (country: string) => `Live jackpots, next draws and the latest results for every ${country} lottery we track.`,
    totalAfter: 'in jackpots up for grabs right now.',
    biggestHere: 'Biggest here',
    biggestNow: 'Biggest right now',
    seeJackpot: 'See the jackpot',
    filter: 'Filter by country',
    allCountries: 'All countries',
    none: 'No lotteries found for this country yet.',
  },

  lottery: {
    notFound: 'Lottery not found',
    metaTitle: (name: string) => `${name} Jackpot, Next Draw & How to Play`,
    metaDescription: (name: string, where: string, jackpot: string | null, playable: boolean) =>
      `${name}${where} jackpot${jackpot ? ` now ${jackpot}` : ''}: how to play, odds, next draw time and the latest winning numbers.${playable ? ' Play online from anywhere.' : ''}`,
    currentJackpot: 'Current jackpot',
    playNow: (name: string) => `Play ${name} now`,
    latestNumbers: 'Latest winning numbers',
    drawJackpot: (amount: string) => `Draw jackpot: ${amount}`,
    recentResults: 'Recent results',
    allResultsFor: (name: string) => `All ${name} results`,
    frequency: 'Number frequency',
    goodToKnow: 'Good to know',
    howItWorks: (name: string) => `How ${name} works`,
    mainNumbers: 'Main numbers',
    bonusNumbers: 'Bonus numbers',
    country: 'Country',
    explore: 'Keep exploring',
    related: 'Related lotteries',
    more: 'More lotteries',
    stickyName: (name: string) => `${name} jackpot`,
    resultsHeading: (name: string) => `${name} results and next draw`,
    drawBefore: (date: string) => `Draw before: ${date}`,
  },

  stats: {
    howOften: (period: string) => `How often each number has come up ${period}.`,
    period: (draws: number, since: string | null) => `across all ${draws} draws${since ? ` since ${since}` : ''}`,
    notEnough: 'Not enough draw history yet to show number trends.',
    mostDrawnBonus: 'Most drawn bonus numbers',
    drawn: (n: number) => `${n}× drawn`,
    share: (percent: number) => `${percent}% of draws`,
  },

  results: {
    metaTitle: 'Latest Lottery Results – Winning Numbers Today',
    metaDescription:
      'Latest lottery results and winning numbers from around the world: Powerball, Mega Millions, EuroMillions, SuperEnalotto and more, updated after every draw.',
    heading: ['Latest lottery ', 'results'],
    intro: 'Winning numbers from every lottery we track, newest first.',
    mostRecent: (date: string) => `Most recent draw: ${date}.`,
    none: 'No results available right now. Check back soon.',
    index: { kicker: 'A–Z', title: 'Results by lottery', description: 'Jump straight to the results page for any lottery.' },
  },

  lotteryResults: {
    notFound: 'Results not found',
    metaTitle: (name: string) => `${name} Results – Latest Winning Numbers`,
    // By slug, for lotteries that English speakers search for under another name than ours.
    metaTitles: {
      // /lotteries/france-loto is the page Google shows for "france lotto results", so this one goes for past results.
      'france-loto': 'French Loto Results History – Past Numbers & Prizes',
      'hungary-otoslotto': 'Otoslotto Results – Hungary Lotto 5/90 Winning Numbers',
      'italy-millionday': 'Italy Million Day Results – 1 PM & 8:30 PM Numbers',
      'spain-bonoloto': 'BonoLoto Results – Spain Daily Lotto Winning Numbers',
      'usa-mega-millions': 'Mega Millions Winning Numbers & Next Drawing',
    } as Record<string, string>,
    metaDescription: (name: string, where: string, numbers: string, date: string) =>
      `Latest ${name} result${where}: ${numbers}, drawn ${date}. See previous winning numbers, jackpots and the next draw.`,
    metaDescriptionEmpty: (name: string, where: string) =>
      `${name} results${where}: winning numbers, jackpots and next draw times, updated after every draw.`,
    latest: 'Latest result',
    drawJackpot: 'Jackpot for this draw:',
    none: (name: string) => `No ${name} results yet. Check back after the next draw.`,
    nextJackpot: (amount: string) => `${amount} jackpot`,
    check: {
      kicker: 'Did you win?',
      title: (name: string) => `Check your ${name} numbers`,
      description: (name: string) => `Enter your numbers to see every ${name} draw they matched, best matches first.`,
      open: 'Open the full checker',
    },
    previous: (name: string) => `Previous ${name} results`,
    mostDrawn: (name: string) => `Most drawn ${name} numbers`,
    hotCold: 'All hot and cold numbers',
    about: (name: string) => `About ${name} results`,
    aboutText: (name: string, country: string | null) =>
      `We publish the latest ${name} winning numbers here shortly after each draw${country ? `, alongside results for other lotteries in ${country} and around the world` : ''}.`,
    aboutLatest: (name: string, numbers: string, date: string) => `The most recent ${name} result was ${numbers} on ${date}.`,
    aboutNext: (name: string, date: string, time: string, jackpot: string | null) =>
      `The next ${name} draw is on ${date} at ${time}${jackpot ? ` with an estimated jackpot of ${jackpot}` : ''}.`,
    more: (name: string) => `More about ${name}`,
    others: { kicker: 'Keep checking', title: 'More lottery results' },
  },

  // France Loto's official prize table.
  prizes: {
    title: 'Prizes and winners',
    match: 'You match',
    winners: 'Winners',
    prize: 'Prize each',
    tier: (main: number, chance: boolean) =>
      main === 0 ? 'Chance number, alone or with 1 number' : `${main} numbers${chance ? ' + Chance' : ''}`,
    noWinner: 'None',
    second: 'Second draw (Lotto Plus)',
    secondText: 'An optional extra on the same ticket. It uses your five main numbers, without the Chance number.',
    secondShort: 'Second draw',
    codes: (n: number, amount: string) => `${n} winning Loto codes, ${amount} each`,
    source: 'Official figures from',
  },

  checker: {
    metaTitle: 'Check My Lottery Numbers – Free Results Checker',
    metaDescription:
      'Check your lottery numbers against past draws for Powerball, EuroMillions, SuperEnalotto and more. See every draw your numbers matched, best matches first.',
    heading: ['Check my ', 'results'],
    intro: 'Pick your lottery, enter your numbers and see every draw they matched, best matches first.',
    unknown: 'We don’t have results for that lottery. Choose another one above.',
    disclaimer:
      'This shows which numbers matched. Prize rules differ between lotteries, so always confirm a win with the official lottery operator.',
    latestResults: (name: string) => `Latest ${name} results`,
    checked: (draws: number, name: string, since: string | null) =>
      `Checked against ${draws} ${name} draw${draws === 1 ? '' : 's'}${since ? ` since ${since}` : ''}.`,
    best: 'Your best result',
    bestOn: (match: string, date: string) => `${match} on ${date}`,
    matchesIn: (n: number) => `Matches in ${n} draw${n === 1 ? '' : 's'}.`,
    noMatches: 'No matches this time',
    noneCameUp: 'None of your numbers came up.',
    noDraws: (name: string) => `We don’t have any ${name} draws to check yet.`,
    // "3 numbers + 1 extra + bonus ball"
    match: (main: number, extra: number, bonus: number) =>
      [
        `${main} number${main === 1 ? '' : 's'}`,
        extra ? `${extra} extra` : '',
        bonus ? (bonus === 1 ? 'bonus ball' : `${bonus} bonus balls`) : '',
      ]
        .filter(Boolean)
        .join(' + '),
  },

  // The short {hotcold} summary inside lottery reviews. Lists arrive as ready-made HTML.
  hotColdSummary: {
    and: 'and',
    // What the extra ball is called, for lotteries that draw only one kind of it.
    extraNames: {
      'usa-powerball': 'Powerball',
      'usa-mega-millions': 'Mega Ball',
      euromillions: 'Lucky Star',
      eurojackpot: 'Euro number',
      'spain-el-gordo': 'key number',
    } as Record<string, string>,
    extraName: 'bonus number',
    intro: (draws: number, name: string, from: string, to: string) =>
      `From the <strong>${draws} ${name} draws</strong> in our archive (${from} to ${to}), updated automatically after every draw:`,
    hottest: (list: string, n: number, count: number) =>
      `${list} ${n === 1 ? 'is the hottest main number' : 'are the hottest main numbers'}, drawn ${count === 1 ? 'once' : count === 2 ? 'twice' : `${count} times`}${n > 1 ? ' each' : ''}.`,
    expected: (count: string) => `Pure chance would predict about ${count}.`,
    hottestExtra: (extra: string, list: string, n: number, count: number) =>
      `${n === 1 ? `The hottest ${extra} is` : `The hottest ${extra}s are`} ${list}, drawn ${count === 1 ? 'once' : count === 2 ? 'twice' : `${count} times`}${n > 1 ? ' each' : ''}.`,
    oneMissing: (list: string) => `Only ${list} hasn't come up at all yet.`,
    missing: (n: number, list: string, all: boolean) => `${n} main numbers haven't come up at all yet${all ? ': ' : ', including '}${list}.`,
    noneMissing: 'Every main number has now come up at least once.',
    seeAll: (name: string) => `See every ${name} number, counted over several years`,
  },

  jackpots: {
    metaTitle: 'Biggest Lottery Jackpots Right Now, Ranked',
    metaDescription: (list: string) => `Today’s biggest lottery jackpots: ${list}. See how many draws each has rolled over, when it was last won and the odds.`,
    crumb: 'Biggest jackpots',
    heading: ['Biggest lottery jackpots ', 'right now'],
    intro: 'Every jackpot we track, ranked by its value in US dollars, with how long it has been growing and how hard it is to win.',
    top: (name: string, amount: string) => `${name} leads with ${amount}.`,
    list: { title: 'The ranking', description: 'Amounts are the advertised jackpots. The dollar figure is approximate.' },
    about: (usd: string) => `about ${usd}`,
    odds: (odds: string) => `Odds 1 in ${odds}`,
    rolled: (n: number, atLeast: boolean) => `${atLeast ? 'At least ' : ''}${n} ${n === 1 ? 'draw' : 'draws'} without a winner`,
    lastWon: (amount: string, date: string) => `Last won: ${amount} on ${date}`,
    fresh: { title: 'Jackpots won most recently', description: 'These have just started again, so their prizes are small for now.' },
    value: {
      title: 'Big jackpot or better odds?',
      text: (big: string, bigOdds: string, small: string, smallOdds: string, times: string) =>
        `The biggest prizes usually come with the longest odds. ${big} is 1 in ${bigOdds}, while ${small} is 1 in ${smallOdds}, which makes its jackpot ${times} times easier to win.`,
    },
    how: {
      title: 'How we count rollovers',
      text: 'When nobody wins, the next jackpot is bigger. When somebody does, it drops back. We compare the jackpot on offer at each draw to find the last drop. Our records start in September 2026, so a longer run is shown as “at least”. We leave the count out for prizes that don’t grow this way.',
    },
    faqTitle: 'Jackpot questions',
    faq: {
      biggest: { question: 'What is the biggest lottery jackpot right now?', answer: (name: string, amount: string, second: string, secondAmount: string) => `${name}, at ${amount}. ${second} is next, at ${secondAmount}.` },
      won: {
        question: (name: string) => `Has the ${name} jackpot been won?`,
        yes: (amount: string, date: string, next: string) => `Yes. The latest draw, on ${date}, had a jackpot of ${amount}, and it was won. The next one is ${next}.`,
        no: (n: number, atLeast: boolean, next: string, last: string | null) => `Not in the latest draw. It has gone ${atLeast ? 'at least ' : ''}${n} ${n === 1 ? 'draw' : 'draws'} without a winner and now stands at ${next}.${last ? ` ${last}.` : ''}`,
      },
    },
    links: { times: 'When is each lottery drawn?', tax: 'How much would you keep after tax?' },
  },

  drawTimes: {
    metaTitle: 'Lottery Draw Times in Your Time Zone',
    metaDescription: 'What time is the lottery drawn where you live? Powerball, Mega Millions, EuroMillions and more, shown in your own time zone, with today’s draws first.',
    crumb: 'Draw times',
    heading: ['Lottery draw times ', 'where you live'],
    intro: 'Every lottery we track, in the order they are drawn next. Times switch to your own clock, or pick another place.',
    schedule: { title: 'Next draws' },
    big: { title: 'The big draws around the world', description: 'The day can change with the time zone. A Saturday night draw in New York is on Sunday morning in London.' },
    lottery: 'Lottery',
    daysAt: (days: string, time: string) => `${days} at ${time}`,
    // Columns of the table: a name and its time zone.
    places: [
      ['UK and Ireland', 'Europe/London'],
      ['New York', 'America/New_York'],
      ['South Africa', 'Africa/Johannesburg'],
      ['Sydney', 'Australia/Sydney'],
      ['New Zealand', 'Pacific/Auckland'],
    ] as [string, string][],
    note: 'Times are for the coming week and are the ones theLotter lists, so a broadcast can start a few minutes earlier or later. Ticket sales close before the draw. Holidays can move a draw to another day.',
    faqTitle: 'Draw time questions',
    faq: {
      where: { question: (name: string, place: string) => `What time is the ${name} draw in ${place}?`, answer: (name: string, times: string, place: string) => `In ${place}, this week’s ${name} draws are on ${times}.` },
      // [lottery slug, place name, time zone]
      asked: [
        ['usa-powerball', 'the UK', 'Europe/London'],
        ['usa-mega-millions', 'the UK', 'Europe/London'],
        ['euromillions', 'Ireland', 'Europe/Dublin'],
        ['usa-powerball', 'New Zealand', 'Pacific/Auckland'],
      ] as [string, string, string][],
      change: {
        question: 'Why do draw times change during the year?',
        answer: 'Clocks don’t change on the same dates everywhere. The US moves its clocks in March and November, and Europe a few weeks apart from it, so for those weeks US draws are an hour earlier than usual in the UK. Australia and New Zealand change the other way round. This page works it out for each draw.',
      },
    },
  },

  tax: {
    metaTitle: 'Lottery Tax Calculator: What Would You Keep?',
    metaDescription: 'Work out what is left of a lottery win after tax. Powerball, EuroMillions, SuperEnalotto and more, for winners in the UK, Ireland, Australia, Canada and New Zealand.',
    crumb: 'Tax calculator',
    heading: ['Lottery tax calculator: ', 'what would you keep?'],
    intro: 'Two countries can matter: the one where the ticket is sold, and the one where you live. Pick both to see what reaches you.',
    table: {
      title: 'What is left of a 1 million prize',
      description: 'By where the ticket is sold, before any tax in your own country. For US tickets this is a cash prize won by someone living abroad, before state tax.',
      soldIn: 'Ticket sold in',
      rule: 'Rule',
      left: 'You are paid',
      none: 'No tax on the prize',
      above: (rate: string, amount: string) => `${rate} of the part above ${amount}`,
      all: (rate: string) => `${rate} of the prize`,
    },
    home: {
      title: 'Tax where you live',
      items: [
        ['UK', 'Lottery prizes aren’t taxed, including foreign ones. Interest you earn on the money later is.'],
        ['Ireland', 'Lottery prizes are outside capital gains tax, and there is no tax on EuroMillions prizes.'],
        ['Australia', 'You don’t need to declare a prize from an ordinary lottery.'],
        ['Canada', 'Prizes aren’t taxed, but that also means you can’t use Canadian tax to offset what the US takes.'],
        ['New Zealand', 'A lottery win isn’t normally income. For a large prize from abroad, speak to an accountant first.'],
        ['Anywhere else', 'We haven’t confirmed the rules, so the calculator stops at what the lottery pays you.'],
      ] as [string, string][],
    },
    faqTitle: 'Lottery tax questions',
    faqs: [
      { question: 'Do UK residents pay tax on a Powerball win?', answer: 'Not in the UK. The US normally holds back 30% before paying you. Its tax treaty with the UK generally exempts gambling winnings, so you can usually claim that back by filing a US tax return (form 1040-NR), and you need a US taxpayer number (ITIN) to do it. State tax, if there is any, is separate.' },
      { question: 'Are EuroMillions winnings taxed?', answer: 'It depends on where the ticket was bought. The UK, Ireland, France, Austria, Belgium and Luxembourg take nothing. Spain takes 20% of the part above €40,000, and Portugal 20% of the part above €5,000. Switzerland taxes very large prizes.' },
      { question: 'Why is a US jackpot worth less than advertised?', answer: 'The advertised figure is the total of 30 yearly payments. Most winners take the cash value at once instead. For the $113 million Powerball jackpot of 26 December 2026, that was $47.5 million.' },
      { question: 'How much tax is there on a SuperEnalotto win?', answer: 'Italy takes 20% of the part above €500 before you are paid. The jackpot is the real cash amount, not a series of payments.' },
    ],
    sources: 'Sources:',
    disclaimer: 'Last checked 26 December 2026. This is general information, not tax advice. Rules change and depend on your situation, so check with a tax adviser before you act on a real win.',
  },

  hotCold: {
    metaTitle: (name: string) => `${name} Hot and Cold Numbers`,
    metaDescription: (name: string, extra: string | null, hot: string, cold: string, total: string, date: string) =>
      `Hottest ${name} numbers: ${hot}${extra ? ` and ${extra}` : ''}. Coldest: ${cold}. Counted from ${total} draws up to ${date}.`,
    crumb: 'Hot and cold numbers',
    heading: (name: string) => `${name} hot and cold numbers`,
    hottest: 'Hottest',
    coldest: 'Coldest',
    lastCounted: 'Last draw counted:',
    onDate: (date: string) => `on ${date}`,
    main: {
      title: 'Hottest and coldest main numbers',
      description: (n: number) => `If every number came up equally often, each would have been drawn about ${n} times by now.`,
    },
    mostDrawn: 'Most drawn',
    leastDrawn: 'Least drawn',
    recent: { title: 'Recent form', description: 'What has been coming up lately, and what has gone missing.' },
    hotInLast: (n: number) => `Hot in the last ${n} draws`,
    longest: 'Longest since last drawn',
    times: (n: number) => `${n} times`,
    missed: (n: number) => `${n} draws missed`,
    luck: {
      title: 'Is the hottest number special?',
      text: (n: number, count: number, expected: number, low: number, high: number, inRange: number, pool: number) =>
        `Number ${n} has come up ${count} times, against about ${expected} expected. That gap looks big, but some spread is normal. Chance alone should put roughly two thirds of the numbers between ${low} and ${high} appearances, and ${inRange} of the ${pool} are in that range.`,
    },
    every: { title: (name: string) => `Every ${name} number`, description: 'How many times each ball has been drawn, and when it last came up.' },
    mainTable: (pool: number) => `Main numbers, 1 to ${pool}`,
    extraTable: (extra: string, pool: number) => `${extra}, 1 to ${pool}`,
    never: 'Not drawn yet',
    source: 'Source:',
    faqTitle: (name: string) => `${name} hot and cold numbers FAQ`,
    latestResults: (name: string) => `Latest ${name} results`,
    howItWorks: (name: string) => `How ${name} works`,
    others: 'More hot and cold numbers:',
    faq: {
      common: {
        question: (name: string) => `What are the most common ${name} numbers?`,
        answer: (since: string, list: string) => `Since ${since}, the most drawn main numbers are ${list}.`,
      },
      rare: {
        question: (name: string) => `What are the least common ${name} numbers?`,
        answer: (list: string) => `The least drawn main numbers are ${list}.`,
      },
      overdue: {
        question: (name: string) => `Which ${name} number is most overdue?`,
        answer: (main: number, draws: number) => `Main number ${main} has waited longest: ${draws} draws without coming up.`,
      },
      chances: {
        question: 'Do hot or cold numbers improve your chances?',
        answer: (odds: string) =>
          `No. Every draw is random and the balls have no memory, so every number has the same chance each time. The jackpot odds are 1 in ${odds} whichever numbers you choose.`,
      },
    },
    // What differs from one lottery to the next.
    games: {
      powerball: {
        name: 'Powerball',
        extra: {
          name: 'Powerball',
          title: 'Hottest and coldest Powerballs',
          description: (expected) => `Each of the 26 Powerballs would be expected about ${expected} times.`,
          most: (n, count) => `The most drawn Powerball is ${n}, which has come up ${count} times.`,
          least: (n, count) => `The least drawn Powerball is ${n}, with ${count} appearances.`,
          overdue: (n, draws) => `Among the Powerballs it is ${n}, at ${draws} draws.`,
        },
        intro: (total, from, to) =>
          `How often every US Powerball number has come up in ${total} draws, from ${from} to ${to}. Updated after every draw.`,
        key: 'Red is hot and blue is cold. The gold ball is the Powerball, which is drawn from its own set of 26.',
        sourceLink: 'New York Lottery winning numbers on data.ny.gov',
        sourceAfter: ', plus our own results for the newest draws. Double Play draws are not counted.',
        start: {
          question: 'Why do the counts start in October 2015?',
          answer:
            'That is when Powerball moved to its current format: five main numbers from 1 to 69 and one Powerball from 1 to 26. Older draws used different ranges, so mixing them in would make some numbers look hot or cold when they are not.',
        },
      },
      megaMillions: {
        name: 'Mega Millions',
        extra: {
          name: 'Mega Ball',
          title: 'Hottest and coldest Mega Balls',
          description: (expected, draws) =>
            `Counted from the ${draws} draws since 8 April 2025, when ball 25 was removed. Each of the 24 left would be expected about ${expected} times, so a gap of a few draws means little.`,
          most: (n, count) => `The most drawn Mega Ball since April 2025 is ${n}, which has come up ${count} times.`,
          least: (n, count) => `The least drawn Mega Ball since April 2025 is ${n}, with ${count} appearances.`,
          overdue: (n, draws) => `Among the Mega Balls it is ${n}, at ${draws} draws.`,
        },
        intro: (total, from, to) =>
          `How often each main number has come up in ${total} Mega Millions draws, from ${from} to ${to}. Mega Balls are counted from April 2025, when their range changed.`,
        key: 'Red is hot and blue is cold. The gold ball is the Mega Ball, which is drawn from its own set of 24.',
        sourceLink: 'New York Lottery winning numbers on data.ny.gov',
        sourceAfter: ', plus our own results for the newest draws.',
        start: {
          question: 'Why are main numbers and Mega Balls counted from different dates?',
          answer:
            'The main numbers have run from 1 to 70 since 31 October 2017, so every draw since then is comparable. The Mega Ball ran from 1 to 25 until April 2025, when ticket prices rose to $5 and the range was cut to 24. Each remaining Mega Ball now comes up slightly more often, so older counts would not be a fair comparison.',
        },
      },
      franceLoto: {
        name: 'France Loto',
        extra: {
          name: 'Chance number',
          title: 'Hottest and coldest Chance numbers',
          description: (expected) => `The Numéro Chance is drawn from 1 to 10, so each would be expected about ${expected} times.`,
          most: (n, count) => `The most drawn Chance number is ${n}, which has come up ${count} times.`,
          least: (n, count) => `The least drawn Chance number is ${n}, with ${count} appearances.`,
          overdue: (n, draws) => `Among the Chance numbers it is ${n}, at ${draws} draws.`,
        },
        intro: (total, from, to) => `How often every French Loto number has come up in ${total} draws, from ${from} to ${to}. Updated after every Monday, Wednesday and Saturday draw.`,
        key: 'Red is hot and blue is cold. The gold ball is the Numéro Chance, which is drawn from its own set of 10.',
        sourceLink: 'FDJ’s published Loto results',
        sourceAfter: ', plus our own results for the newest draws. The second draw, which has five numbers and no Chance number, is not counted.',
        start: {
          question: 'Why do the counts start in November 2019?',
          answer: 'That is when FDJ relaunched Loto and added a second draw to each evening. We count only the main draw since then, so every draw here was held under the same rules.',
        },
      },
      otoslotto: {
        name: 'Otoslotto',
        intro: (total, _from, to) => `Hungary has drawn five numbers from 90 since 1957, and we have counted every one: ${total} draws up to ${to}.`,
        key: 'Red is hot and blue is cold. Otoslotto has no bonus ball.',
        sourceLink: 'Szerencsejáték Zrt.’s published Otoslotto results',
        sourceAfter: ', plus our own results for the newest draws.',
        start: {
          question: 'Has Otoslotto always used the same numbers?',
          answer: 'Yes. Every draw since the first one on 7 March 1957 has been five numbers from 1 to 90. So the whole history can be compared, with no draws left out.',
        },
      },
    } as Record<HotColdKey, HotColdWords>,
  },
}

export type Messages = typeof en
