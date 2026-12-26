import type { CountryGuide } from '@/lib/country-guides'

export const ireland: CountryGuide = {
  locale: 'en',
  path: '/play-from-ireland',
  timeZone: 'Europe/Dublin',
  updated: '2026-12-26',
  metaTitle: 'How to Play Powerball and Mega Millions from Ireland',
  metaDescription: 'How to play US lotteries from Ireland: how theLotter buys your ticket, draw times on the Irish clock, what it costs, and what tax you’d pay on a win.',
  crumb: 'Play from Ireland',
  footer: 'Play US lotteries from Ireland',
  heading: ['Play Powerball and Mega Millions ', 'from Ireland'],
  intro: 'No shop in Ireland sells US lottery tickets. theLotter takes orders from Irish residents and buys the ticket in America for you. Here’s how it works, what a win would really pay, and what to check first.',
  disclosure: '18+. We earn a commission if you buy through our links to theLotter.',
  lotteries: {
    title: 'What you can play',
    description: 'Current jackpots, with normal draw times on the Irish clock.',
    list: [
      { slug: 'usa-powerball', note: 'theLotter’s minimum order is 3 lines.' },
      { slug: 'usa-mega-millions', note: 'theLotter’s minimum order is 2 lines.' },
      { slug: 'eurojackpot', note: 'Ireland isn’t one of the EuroJackpot countries, so shops here don’t sell it.' },
      { slug: 'italy-superenalotto', note: 'Italy’s big one. It has the longest odds of the four.' },
    ],
  },
  jackpot: 'Jackpot',
  drawn: (times) => `Drawn ${times}, Irish time`,
  daysAt: (days, time) => `${days} at ${time}`,
  odds: (odds) => `Jackpot odds 1 in ${odds}`,
  about: (lottery) => `About ${lottery}`,
  content: `
<h2>How buying from Ireland works</h2>
<ol>
<li><strong>Open an account with theLotter.</strong> Ireland is on the list of countries in its sign-up form. You need to be 18 or over.</li>
<li><strong>Pick your lottery and your numbers.</strong> Or let the site pick them at random.</li>
<li><strong>Pay online.</strong> You see the full price before you pay.</li>
<li><strong>theLotter’s agent buys a paper ticket in the US.</strong> A scan goes into your account before the draw. For Mega Millions it can be a copy of the ticket details instead.</li>
<li><strong>Your numbers are checked after the draw.</strong> Smaller prizes are paid into your account. A jackpot normally has to be claimed from the lottery itself, usually in person.</li>
</ol>
<p>You’re playing the real American draw, not betting on its result. Our <a href="/pages/play-world-lotteries-online">guide to playing world lotteries online</a> covers the service in more detail.</p>

<h2>What it costs</h2>
<p>More than it would in America. A Powerball line is $2 in a US shop and a Mega Millions line is $5. theLotter adds its own charge for buying the ticket, keeping it safe and handling prizes, and it takes no cut of what you win.</p>
<p>Look at the total rather than the price per line, because of the minimum order: three lines for Powerball and two for Mega Millions. Then check whether you’ve picked a single draw or a subscription, which keeps charging you until you cancel.</p>
<p>For EuroMillions, buy from the National Lottery instead. It’s sold here, so there’s no reason to pay someone else to fetch the ticket.</p>

<h2>When the draws are in Ireland</h2>
<p>Both US draws happen late in the evening in America, which is about 4 in the morning here. Powerball’s Saturday night draw is on Sunday morning in Ireland. The gap is an hour shorter for a few weeks in spring and one in autumn, when the clocks change on different dates.</p>
<p>Orders close before the draw, so aim for the evening before rather than the last minute. You can see every lottery on your own clock on our <a href="/lottery-draw-times">draw times page</a>, and the numbers go up on our <a href="/results">results page</a> after each draw.</p>

<h2>What tax would you pay?</h2>
<p><strong>In Ireland, none on the win itself.</strong> Lottery winnings are exempt from capital gains tax, and Ireland doesn’t tax them as income. Interest you earn on the money is taxable, and so are large gifts to other people.</p>
<p><strong>In the US, 30% is normally held back</strong> from a big prize won by someone living abroad. Some states take a share too.</p>
<p>The US and Ireland have a tax treaty, and gambling winnings fall under its “other income” article. That means someone who is genuinely tax resident in Ireland can apply to get the federal 30% back by filing a US tax return (Form 1040-NR). Being Irish isn’t enough. In 2017 a US court turned down JP McManus’s claim for tax held on gambling winnings because it found he wasn’t resident here for the purposes of the treaty.</p>
<p>The advertised jackpot is also not what you’d get at once. It’s paid over 30 years, and the cash option is often less than half. Our <a href="/lottery-tax-calculator">lottery tax calculator</a> works it out for any prize. For a real win, pay for proper tax advice before you claim.</p>

<h2>Is it legal to play from Ireland?</h2>
<p>We can’t give you a simple yes, so here’s what we know. theLotter accepts customers in Ireland. Its licence is from the Malta Gaming Authority, not from Ireland.</p>
<p>Irish gambling law is changing. The Gambling Regulation Act 2024 set up a new regulator, the Gambling Regulatory Authority of Ireland, and its licences are being brought in step by step. The part that covers lotteries hasn’t started yet. Until it does, the position of services like this one isn’t settled, and it could change what’s offered here. The <a href="https://www.grai.ie" target="_blank" rel="noopener">regulator’s website</a> has the latest.</p>

<h2>Keep it fun</h2>
<p>The chance of a Powerball jackpot is about 1 in 292 million, so treat the price as money spent. Set a limit before you order and don’t chase losses. If gambling is causing you or someone close to you problems, <a href="https://www.gamblingcare.ie" target="_blank" rel="noopener">GamblingCare.ie</a> is free, confidential and open all hours on <a href="tel:1800936725">1800 936 725</a>.</p>
`,
  faqTitle: 'Playing from Ireland: common questions',
  faqs: [
    { question: 'Can I play Powerball from Ireland?', answer: 'theLotter accepts orders from Irish residents aged 18 or over and buys the ticket in the US for you. Its licence is from Malta, not Ireland, and Irish gambling law is still changing.' },
    { question: 'What time is the Powerball draw in Ireland?', answer: 'Usually 3:59 AM on Tuesday, Thursday and Sunday. For a few weeks around the clock changes it’s 2:59 AM.' },
    { question: 'What time is the Mega Millions draw in Ireland?', answer: 'Usually 4:00 AM on Wednesday and Saturday, or 3:00 AM for a few weeks around the clock changes.' },
    { question: 'Would I pay tax on a US lottery win in Ireland?', answer: 'Ireland doesn’t tax the win. The US normally holds back 30%. If you’re tax resident in Ireland, the tax treaty lets you apply for that back with a US tax return.' },
    { question: 'Do I have to go to America to collect a prize?', answer: 'Not for smaller prizes, which are paid into your theLotter account. A jackpot usually has to be claimed in person from the lottery.' },
  ],
  checked: 'Facts checked on 26 December 2026 against theLotter’s own pages, Ireland’s Taxes Consolidation Act 1997 (section 613), the US court ruling in McManus v. United States, and the Gambling Regulation Act 2024. This page is general information, not legal or tax advice.',
}
