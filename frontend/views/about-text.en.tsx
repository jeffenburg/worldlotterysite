import Link from 'next/link'
import type { AboutText } from './about-page'

export const aboutEn: AboutText = {
  metaTitle: 'About Us & How We Make Money',
  metaDescription:
    'World Lottery Site is a tiny independent lottery site. Here is who we are, how we make money (commission from theLotter), where our facts come from and what we track.',
  kicker: 'About us',
  heading: ['A tiny lottery site, ', 'honestly run'],
  intro:
    'No big company, no call centre, no hype. Just jackpots, results and plain-English guides, plus a straight answer about how we pay the bills.',
  sections: {
    'who-we-are': {
      title: 'Who we are',
      body: (
        <>
        <p>
          World Lottery Site is a small, independent site run by one or two people who like lotteries a bit too much. We&apos;re not a lottery, we
          don&apos;t sell tickets, and we&apos;re not connected to any lottery operator.
        </p>
        <p>
          What we do: track jackpots and results for lotteries around the world, explain how each game really works, and keep the numbers honest,
          including the not-so-fun ones, like the odds.
        </p>
        </>
      ),
    },
    'how-we-make-money': {
      title: 'How we make money',
      body: (
        <>
        <p>
          <strong>We earn a commission from theLotter.</strong> Many &ldquo;Play&rdquo; buttons and links on this site go to theLotter, an online
          service that buys official lottery tickets on players&apos; behalf. If you buy tickets after following one of our links, theLotter pays us
          a commission.
        </p>
        <ul>
          <li>It doesn&apos;t change the price you pay.</li>
          <li>It doesn&apos;t change what we write: odds, prices and rules are the same whether or not a lottery is on theLotter.</li>
          <li>We&apos;d rather you play a little, for fun, than a lot. See &ldquo;Play responsibly&rdquo; below.</li>
        </ul>
        </>
      ),
    },
    'our-facts': {
      title: 'Where our facts come from',
      body: (
        <>
        <p>
          Jackpots and results update automatically several times an hour. Our reviews and guides are checked against the official lottery operators
          and reputable news reports, and each one shows the date it was last updated. Hot and cold number stats come from our own archive of past
          draws. The <Link href="/powerball-hot-cold-numbers">Powerball hot and cold numbers</Link> also use the New York Lottery&apos;s published draw history.
        </p>
        <p>
          We do our best, but mistakes happen. Always check your ticket against the official lottery before you celebrate (or despair).
        </p>
        </>
      ),
    },
    'privacy': {
      title: 'Privacy',
      body: (
        <>
        <p>There are no accounts, no newsletter and no advertising cookies here.</p>
        <p>
          We count visits to our pages without cookies. We record the page, the time, the site you came from and your country. To count you once a day
          rather than once a page, we turn your IP address and browser type into a code that changes every day. We don&apos;t keep the address for these visits.
        </p>
        <p>
          We also record clicks on links to theLotter: which link was clicked and on which page, the time, your browser type, your IP address and the
          approximate location it gives. We use it to see which links are useful and to leave out automated clicks. We don&apos;t sell any of this or
          share it with anyone else. Once you&apos;re on theLotter&apos;s site, their own privacy policy applies.
        </p>
        </>
      ),
    },
    'play-responsibly': {
      title: 'Play responsibly',
      body: (
        <>
        <p>Lotteries are a game of chance and are designed to pay out less than they take in. Play for fun, never as a plan.</p>
        <ul>
          <li>You must be 18 or over to play (older in some places).</li>
          <li>Set a budget you&apos;re happy to lose, and stick to it.</li>
          <li>Never chase losses or spend money meant for bills.</li>
          <li>
            If it stops being fun, talk to someone: <a href="https://www.begambleaware.org" target="_blank" rel="noopener">BeGambleAware</a> in the
            UK, or call 1-800-GAMBLER in the US.
          </li>
        </ul>
        <p>
          New to all this? Start with our guide on <Link href="/pages/how-to-play-the-lottery">how to play the lottery</Link>.
        </p>
        </>
      ),
    },
  },
}
