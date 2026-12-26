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
    bonusNumber: 'Bonus number',
    history: 'History',
    trends: 'Trends',
    breadcrumb: 'Breadcrumb',
    onThisPage: 'On this page',
    currentJackpots: 'Current jackpots',
    resultsFor: (name: string) => `${name} results`,
    play: (name: string) => `Play ${name}`,
    lotteryCount: (n: number) => `${n} ${n === 1 ? 'lottery' : 'lotteries'}`,
  },

  footer: {
    countries: 'Countries',
    allLotteries: 'View all lotteries',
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
    drawCount: (n: number) => `${n} draws`,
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
    stickyName: (name: string) => `${name} jackpot`,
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
      'france-loto': 'France Lotto Results – Latest French Loto Numbers',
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
    allPowerball: 'See every Powerball number, counted since 2015',
  },

  hotCold: {
    metaTitle: 'Powerball Hot and Cold Numbers',
    metaDescription: (hot: string, hotRed: number, cold: string, total: string, date: string) =>
      `Hottest Powerball numbers: ${hot} and Powerball ${hotRed}. Coldest: ${cold}. Counted from ${total} draws up to ${date}.`,
    crumb: 'Hot and cold numbers',
    heading: 'Powerball hot and cold numbers',
    intro: (total: string, from: string, to: string) =>
      `How often every US Powerball number has come up in ${total} draws, from ${from} to ${to}. Updated after every draw.`,
    hottest: 'Hottest',
    coldest: 'Coldest',
    key: 'Red is hot and blue is cold. The gold ball is the Powerball, which is drawn from its own set of 26.',
    lastCounted: 'Last draw counted:',
    onDate: (date: string) => `on ${date}`,
    main: {
      title: 'Hottest and coldest main numbers',
      description: (n: number) => `If every number came up equally often, each would have been drawn about ${n} times by now.`,
    },
    red: { title: 'Hottest and coldest Powerballs', description: (n: number) => `Each of the 26 Powerballs would be expected about ${n} times.` },
    mostDrawn: 'Most drawn',
    leastDrawn: 'Least drawn',
    recent: { title: 'Recent form', description: 'What has been coming up lately, and what has gone missing.' },
    hotInLast: (n: number) => `Hot in the last ${n} draws`,
    longest: 'Longest since last drawn',
    times: (n: number) => `${n} times`,
    missed: (n: number) => `${n} draws missed`,
    every: { title: 'Every Powerball number', description: 'How many times each ball has been drawn, and when it last came up.' },
    mainTable: 'Main numbers, 1 to 69',
    redTable: 'Powerball, 1 to 26',
    never: 'Not drawn yet',
    source: 'Source:',
    sourceLink: 'New York Lottery winning numbers on data.ny.gov',
    sourceAfter: ', plus our own results for the newest draws. Double Play draws are not counted.',
    faqTitle: 'Powerball hot and cold numbers FAQ',
    latestResults: 'Latest Powerball results',
    howItWorks: 'How Powerball works',
    faq: {
      common: {
        question: 'What are the most common Powerball numbers?',
        answer: (since: string, list: string, red: number, count: number) =>
          `Since ${since}, the most drawn main numbers are ${list}. The most drawn Powerball is ${red}, which has come up ${count} times.`,
      },
      rare: {
        question: 'What are the least common Powerball numbers?',
        answer: (list: string, red: number, count: number) =>
          `The least drawn main numbers are ${list}. The least drawn Powerball is ${red}, with ${count} appearances.`,
      },
      overdue: {
        question: 'Which Powerball number is most overdue?',
        answer: (main: number, mainDraws: number, red: number, redDraws: number) =>
          `Main number ${main} has waited longest: ${mainDraws} draws without coming up. Among the Powerballs it is ${red}, at ${redDraws} draws.`,
      },
      chances: {
        question: 'Do hot or cold numbers improve your chances?',
        answer:
          'No. Every draw is random and the balls have no memory, so every number has the same chance each time. The jackpot odds are 1 in 292,201,338 whichever numbers you choose.',
      },
      start: {
        question: 'Why do the counts start in October 2015?',
        answer:
          'That is when Powerball moved to its current format: five main numbers from 1 to 69 and one Powerball from 1 to 26. Older draws used different ranges, so mixing them in would make some numbers look hot or cold when they are not.',
      },
    },
  },
}

export type Messages = typeof en
