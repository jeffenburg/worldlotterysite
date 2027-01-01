# worldlotterysite

A small lottery information site with affiliate links to TheLotter. Two apps live in this repo:

- `backend/`: Laravel 13 on PHP 8.4. It serves the JSON API (`/api/...`), the admin panel (`/admin`) and the scraper commands. See `backend/CLAUDE.md`.
- `frontend/`: Next.js 16 (App Router), the public site. It reads from the backend API (`NEXT_PUBLIC_API_URL`, which defaults to `http://127.0.0.1:8000/api`). See `frontend/CLAUDE.md`.

## Hosting

| Piece | Where |
|---|---|
| Backend web app | Render, built from `backend/Dockerfile` (php:8.4-apache) |
| Scrapes | Render Cron Job **"Lottery Scrapes"** (Docker), runs `php artisan schedule:run` every minute |
| Database | Supabase Postgres (session pooler, us-east-1) |
| Images | Supabase Storage, bucket `images` |
| Frontend | Vercel (worldlotterysite.com redirects to www) |

None of the Render setup is in this repo. It lives in the Render dashboard.

`backend/routes/console.php` schedules `lotteries:jackpots` and `lotteries:results` every 15 minutes. The cron job's `schedule:run` is what triggers them.

## Deploying

- **Render deploys from the `prod` branch, not `main`.** Work on `main` (or a feature branch), then merge or fast-forward `main` into `prod` and push to go live.
- Changes that need a migration have to run against the production DB (see below).

## Running locally (Windows)

PHP 8.4 and Composer come from Herd (`C:\Users\jeffe\.config\herd\bin`). They're on the PATH in PowerShell but not in Git Bash.

```powershell
# terminal 1: API + admin on http://127.0.0.1:8000 (admin at /admin)
cd backend
php artisan serve

# terminal 2: site on http://localhost:3000
cd frontend
npm run dev
```

Optional commands:

- `php artisan schedule:work` runs the scheduler locally, or run `php artisan lotteries:jackpots` / `php artisan lotteries:results` once.
- `php artisan admin:create <email> [--name=Admin]` creates the admin user, or **resets the password** if it already exists.

## ⚠ The local backend uses the LIVE database

`backend/.env` points at the production Supabase Postgres. This is deliberate for now. While it does:

- admin edits made locally change the real site
- `php artisan migrate` changes the production schema
- `admin:create` against an existing email resets the real admin password

API requests are slow locally (4–5 s) because every query goes over the internet to Supabase.

## Affiliate links (`/go/...`)

- `/go/{slug}/{placement}` is a Next.js redirect (`frontend/app/go/[...path]/route.ts`) to theLotter with affiliate ID 8436. It records a row in `link_clicks`, which shows in the admin's Clicks page.
- `{slug}` is **theLotter's** slug (`lotteries.thelotter_slug`, e.g. `usa-megamillions`), not our lottery slug (`usa-mega-millions`).
- Unknown slugs fall back to theLotter's homepage (still with the affiliate ID). The click is logged under the slug that was used, so bad links show up in Clicks.
- **Every link to theLotter must go through `/go/`** (use `playPath()` from `frontend/lib/thelotter.ts`), because the country is only known at click time. Don't add `noreferrer` to these links: the page tag comes from the referring page. Links in CMS content that go straight to theLotter with our ID are rewritten to `/go/` when the page or post is loaded.
- Tags on the redirect: `chan` is the visitor's country as a lowercase code (`gb`, `in`), the affiliate panel's "channel". `data1` is the page the click came from (`lotteries-usa-powerball`, `home`), or `unknown-{placement}` when the browser hides it. `chan` is in theLotter's affiliate FAQ; `data1` is the default name in the affiliate software theirs resembles, and theLotter hasn't confirmed it records it.
- **Bots aren't sent on to theLotter.** `components/play-link-mark.tsx` adds `ok=1` to a play link when somebody clicks, taps or uses the keyboard on it, and `/go/` redirects those straight away. A `/go/` address opened without it (crawlers, but also links in emails or social posts, and browsers without JavaScript) shows a page with a "Continue to theLotter" button (`lib/continue-page.ts`). Never turn that into a refusal: it is what guarantees that a real visitor always gets through. The click is recorded when the address opens, not when the button is pressed.
- **Only `www.worldlotterysite.com` and the bare domain redirect and record clicks.** Any other host (localhost, Vercel previews) shows the address it would have used and sends nothing. If the site's domain changes, update `LIVE_HOSTS` in `frontend/lib/thelotter.ts` or the links stop working.

## Visits and clicks

- **Visits** are in our own `page_views` table and the admin's Visits page (`VisitController`), next to clicks by country and page. `frontend/components/visit-tracking.tsx` sends each page view to `/visit` (`app/visit/route.ts`), which passes it to `POST /api/visits`. No cookies, nothing stored in the browser, live site only, no query strings, and no IP address stored: `visitor_id` is a code that changes every day (UTC), so a visit is one person on one day.
- `App\Services\VisitRecorder` marks a visitor as a `person` once they move the mouse, scroll, tap or type. All of one visitor's views on a day share the verdict.
- **Clicks** on play links are in our own `link_clicks` table and the admin's Clicks page, with a graph (`App\Services\PeriodStats`, days in UTC).
- **People or crawlers:** every click and visit is marked `person`, `unsure` or `crawler` (`visitor` column) as it is stored. The headline totals count `person` only.
  - A click (`App\Services\ClickClassifier`) is a `person` only if the same browser (`DailyVisitor` code from IP address, browser name and day) also has a `person` page view that day. What a click says about itself (`gesture` from the `Sec-Fetch-User` header, the referring page) is faked by crawlers, so it can only count against a click. Without a page view it is `unsure`, including every click from before 26 December 2026.
  - Crawlers are on the `jaybizzle/crawler-detect` list, make more than 10 clicks an hour from one IP address, or visit in a batch: 10 or more direct-only visitors from one country within an hour, on at least half as many different pages (`VisitRecorder::BATCH`). Raise that number if direct visits ever get that common.
  - After changing a rule, press **Sort again** on the **live** admin's Clicks page (`ClickController::sort`). The codes depend on the live `APP_KEY`, so a local copy can't match clicks to visits, and refuses.
- **Leaving out our own visits:** `/ignore-me` on the site (linked from the admin's Visits and Clicks pages) sets a cookie, and `/visit` and `/go/` then record nothing for that browser. It's per browser, not per address. Play links keep working. Ordinary visitors never get the cookie.
- Flags in the admin are `backend/public/flags/` and names `backend/resources/data/countries.json`, both copied from the `flag-icons` package. Use `admin.partials.country`; Windows doesn't show flag emoji.
- If what we record changes, update the privacy section in `views/about-text.en.tsx` and `about-text.es.tsx`.

## Languages (Spanish at `/es`)

- English keeps its addresses at the root. Spanish has translated ones: `/es/loterias/{slug}`, `/es/resultados/{slug}`, `/es/comprobar-resultados`, `/es/numeros-calientes-y-frios-powerball`, `/es/quienes-somos`. Lottery slugs are the same in both. The map is `PATHS` in `frontend/lib/i18n.ts`.
- **Page code lives in `frontend/views/`** and takes a `locale`. The files in `app/(en)/` and `app/es/` are thin routes around it. Each folder has its own root layout (so `<html lang>` is right) and its own 404.
- Text is in `frontend/lib/messages/`: `en.ts`, `es.ts` (same keys, or the build fails) and `ui.ts` for components that run in the browser. Never hard-code visible text in a shared component. Link with `localePath(locale, '/results')` and pass `locale` to the formatters in `lib/format.ts`.
- Spanish is written for Latin America: "premio mayor" (not "bote"), "boleto", "tú", 12.5 M.
- **Spanish guides** are admin pages of type `guide_es`, shown at `/es/guias/{slug}`. They aren't translations of English guides, so they have no hreflang links. There is no Spanish list page; the footer links to them. If one was first saved as an English guide, its `/pages/{slug}` address redirects to the Spanish one once the type is corrected.
- **English only:** news, guides of type `guide`, the CMS text on the homepage, and any lottery text that has no translation. Spanish pages leave these out rather than show English. A lottery without live data and without a translation redirects from its Spanish address to `/es/loterias`.
- **Spanish lottery texts** are admin pages of type `lottery_es`, with the lottery's slug plus `-es` (`mexico-melate-es`), because page slugs are unique. The form adds the ending and refuses a slug that matches no lottery. They use the same `{hero}`-style tokens as the English pages, and `lib/reviews.ts` finds them. Every lottery from a Spanish-speaking country with an English text has one (not La Tinka, which has none in English either). **When a fact changes in the English text, change it there too.** The source HTML is in `content/lotteries/es/`.
- English links in Spanish written pages (`/lotteries/...`, `/go/...`) are pointed at the Spanish addresses when the page is loaded (`spanishLinks` in `lib/thelotter.ts`), so the editor's link list works for both.
- **New lottery:** add its Spanish address on theLotter to `SPANISH_SLUGS` in `lib/thelotter.ts` (from the `hreflang="es"` link on theLotter's page), or Spanish visitors get theLotter in English. If Spanish speakers use another name for it, add that to `LOTTERY_NAMES` in `lib/i18n.ts`.
- Play links on Spanish pages carry `?lang=es`, which `/go/` uses to open theLotter in Spanish. theLotter's site is only in English, Spanish and Portuguese.
- `alternates()` sets the canonical and hreflang links, and the sitemap lists both languages.

## Admin editor (TinyMCE, `backend/resources/views/admin/partials/tinymce.blade.php`)

- **Image upload:** goes to `POST /admin/editor-images` and then Supabase Storage at `images/content/YYYY/MM/`.
- **Button toggle:** sets `<p class="button">`, which the site renders as a pink pill (`.prose p.button a` in `frontend/app/globals.css`).
- **Link list:** ready-made links (play links with placement `article`, lottery pages, guides, news), served from `GET /admin/editor-links`.
- **Cleanup on save:** `App\Services\ContentCleaner` runs in `PageRequest`/`PostRequest`. It strips images with unusable `src` values (`blob:`, pasted embed code, empty) and empty leftovers. It returns the HTML untouched if nothing needs removing.
- The Dockerfile raises PHP's upload limit (8M) so the 5 MB image rule actually works.

## Results pages (SEO)

- `/results` lists every lottery's latest result (newest first) plus an A–Z index by country. `/results/{slug}` is one lottery's results page, titled "{Name} Results – Latest Winning Numbers", with the latest numbers in the meta description.
- Number types from the scraper: `main`, `bonus`, `additional` (e.g. Powerball, Mega Ball, Euro numbers) and `multiplier` (Powerball's Power Play). Use `splitNumbers` / `isBonusBall` from `frontend/lib/results.ts`. Multipliers aren't balls.
- `draw_date` is a calendar date stored as midnight UTC. Format it with `formatDrawDay` (UTC) or it shows the previous day west of UTC.
- **Lotteries with several draws a day** are listed with their time zone in `backend/config/lotteries.php`. Each draw is stored with a `draw_time` (local `HH:MM`, empty for every other lottery), and the scraper fetches every recent draw it hasn't stored by theLotter's draw id, so it also fills gaps. Show draws with `formatDraw`, which adds the time.
- **Double draws in Romania:** on special days (four in 2026, such as New Year's Eve) Loto 6/49 and Joker hold a second draw on the same ticket, and the jackpot moves to it if the first has no winner. The scraper stores the second as a draw of its own, with `draw_time` `2` (`LotteryDraw::SECOND`, `SECOND_DRAW` in `lib/format.ts`), for the lotteries in `second_draws` in `backend/config/lotteries.php`. Its jackpot is only known when it's won. theLotter's page shows it until the next draw, so a day the scraper misses isn't filled in later.
- **Next draw times** are shown in the draw's own time zone (`frontend/lib/draw-zones.ts`, by country), with the visitor's time below when it differs (`components/next-draw-time.tsx`). A lottery in a new country needs its zone there, or it shows UTC.
- Results-page titles that differ from the standard one, to match what people search for, are in `lotteryResults.metaTitles` in `lib/messages/en.ts`.
- **Results-first lottery pages:** Google shows `/lotteries/france-loto` and `/lotteries/italy-millionday` for results searches, so those two (`RESULTS_FIRST` in `lib/results.ts`) open with the numbers instead of the jackpot, and their results pages list the last 40 draws. Keep the titles of a lottery's two pages different, or they compete.
- **France Loto's official results** (`lib/fdj.ts`): FDJ's results file gives the prizes, number of winners, second draw ("Lotto Plus") and Loto codes, plus draws our scraper hasn't stored yet. Its jackpots replace theLotter's, which are sometimes wrong. If FDJ can't be reached, the pages show our own results without the prizes. `{prizes}` places the table on a written page.
- **EuroDreams' jackpot** is paid by the month, and theLotter gives the monthly amount for some draws and the total for others. We always store the total (`top_prize_months` in `backend/config/lotteries.php`, €20,000 × 360 = €7.2M). During a Superdraw (€30,000 or €50,000 a month until it is won) theLotter sometimes gives the ordinary prize for a draw; FDJ's EuroDreams results file has the right one.
- `{latest_numbers}` and `{latest_date}` in a lottery page's meta description are filled with the latest draw.
- `GET /api/lotteries/{slug}` returns the 8 latest draws plus `number_stats` (`App\Services\NumberStats`), which counts numbers across **every** stored draw. Draw history starts in late September 2026.
- `/check-my-results` is the results checker. It's a GET form (`?lottery=…&n=…&x=…`) that loads every draw from `GET /api/lotteries/{slug}/draws` and ranks matches in `frontend/lib/checker.ts`. Pages with query strings are `noindex`.
  - The checker's pick boxes come from the lottery's latest draw. `main` sets how many main numbers you pick. `additional` numbers (Powerball, Lucky Stars) are picked separately. `bonus` balls (Jolly, supplementaries) are matched against your main numbers.
- The site URL is `https://www.worldlotterysite.com` (`frontend/lib/site.ts`; override with `NEXT_PUBLIC_SITE_URL`). The bare domain redirects to www on Vercel. This drives the canonical URLs, `/sitemap.xml` and `/robots.txt`, which blocks `/go/`.

- **Hot and cold number pages** (`views/hot-cold-page.tsx`): `/powerball-hot-cold-numbers` (an old-site address, so never redirect it: redirects win over pages), `/mega-millions-hot-cold-numbers`, `/france-loto-hot-cold-numbers` and `/otoslotto-hot-cold-numbers`. They count every draw since the current number ranges began: Powerball from 7 October 2015, Mega Millions from 31 October 2017 (its Mega Ball only from 8 April 2025, when the range became 1 to 24), France Loto from 6 November 2019 and Otoslotto from the first draw in 1957. `frontend/data/*-draws.json` holds the official records (New York Lottery, FDJ, Szerencsejáték Zrt.; Otoslotto's dates before November 2004 are counted back week by week), and `lib/draw-history.ts` adds newer draws from our API. To refresh the files, run `node scripts/update-draw-history.mjs` from `frontend/`; do this if the scraper ever misses draws. If a lottery changes its number ranges, update the start date in the script and the pools in `HOT_COLD_GAMES`.
- **Adding a hot and cold page:** only for a lottery with at least 300 draws of history. Add it to the script, `HOT_COLD_GAMES`, `hotCold.games` in both message files, `PATHS` in `lib/i18n.ts`, and the two thin routes. The sitemap, footer and links from its results page follow by themselves.

## Tools and live tables

- `/lottery-draw-times`: every lottery's next draw on the visitor's clock. Normal draw days and local times are in `lib/draw-schedule.ts`; the live `next_draw_at` comes first, so holiday changes show. A new lottery, or one that changes its draw days, needs its line there.
- `/lottery-tax-calculator`: rates by country in `lib/lottery-tax.ts`, with its sources and the date they were checked. Only add places with a source, and change the date in the `tax` messages when you re-check.
- `/biggest-lottery-jackpots`: live ranking. `lib/rollovers.ts` works out how many draws a jackpot has gone without a winner from the stored jackpots, and says nothing when they can't show it (fixed prizes, unchanged jackpots). Jackpot odds are in `lib/odds.ts`, which leaves out lotteries whose rules we haven't confirmed.

## Caching and SEO plumbing (frontend)

- **Pages are cached for 5 minutes** (ISR). API fetches use `next: { revalidate: 300 }` (`API_REVALIDATE_SECONDS` in `lib/api.ts`), the root layout sets `revalidate = 300`, and each `[slug]` route returns `[]` from `generateStaticParams` so pages are built on first visit and then cached. **Admin edits take up to 5 minutes to appear on the site.** Only `/lotteries` (country filter) and `/check-my-results` render per request, and their API data is still cached.
- `getJson` returns `null` only on a 404. Other API errors throw, so a cached page keeps being served while the backend is down. The Vercel build now calls the API (for `/`, `/results`, `/news`, `/guides`, the sitemap), so a deploy fails if the backend is unreachable; the previous deploy stays live.
- Old-site URLs (`/powerball`, `/megamillions`, `/top-lottery-jackpots`, …) are 308-redirected in `frontend/next.config.ts`. Redirects win over the `/[slug]` guide route, so don't add one for a guide's slug.
- Titles: `pageTitle()` in `lib/site.ts` drops the " | World Lottery" suffix when it would push a title past ~62 characters. Descriptions: `bestDescription()` skips candidates under 70 characters (the stored lottery descriptions are only a few words).
- Structured data (JSON-LD) comes from `lib/structured-data.ts` via `components/json-ld.tsx`: Organization + WebSite on every page, BreadcrumbList on lottery/results/news/guide pages, Article on lottery pages with written CMS content, NewsArticle on posts, and FAQPage built from a CMS page's "FAQ" `<h2>` section (`<h3>` questions, answers until the next question).

## Automatic content

- **Jackpot-won news posts:** `php artisan news:jackpot-wins` (scheduled hourly at :20 in `routes/console.php`) writes a news post when a jackpot of at least $20M (USD) was won in the last 7 days. "Won" means the next jackpot (the newer draw's, or the current one) dropped below 60% of it. Slug `{lottery-slug}-jackpot-won-{date}`, recorded in the `jackpot_news_log` table, so it never posts twice, even if the post is deleted or its slug is changed in the admin. Wording varies per post. Settings in `backend/config/news.php` (`JACKPOT_NEWS_ENABLED`, `JACKPOT_NEWS_PUBLISH`=false saves drafts, `JACKPOT_NEWS_MIN_USD`). Figures are the scraped ones, which can differ slightly from the official final amount. `--dry-run` shows what it would post. Lotteries in `skip` never get a post, because their jackpot can drop without a win (France Loto); `NO_RUN` in `frontend/lib/rollovers.ts` leaves them out of the jackpots page's counts too.
- **Write with AI** (`/admin/write-with-ai`, `App\Services\AiNewsWriter`): drafts a news post with Claude (Anthropic PHP SDK, `claude-opus-5-5`) from a ready-made idea or a typed theme. It sends the site's live data (jackpots in local draw time, 14 days of results, recent wins, linkable pages, recent post titles) and gets structured JSON back. Posts are always saved **unpublished**, with a "facts to check" box on the edit page. Needs `ANTHROPIC_API_KEY` on the Render web service (without it the page says it isn't set up). Model and effort: `NEWS_AI_MODEL`, `NEWS_AI_EFFORT` in `config/news.php`. Tests fake the API call, so they cost nothing.
- **`{draws Europe/Dublin: usa-powerball, eurojackpot}` token:** in a guide, shows a card for each lottery with its live jackpot, draw times on that clock and a play button (`components/guide-draws.tsx`).
- **Guides to playing from one country:** `play-from-ireland` (English) and `jugar-desde-peru` (Spanish), edited in the admin. Keep them **unpublished until legal advice** on advertising there. Before adding a country, check theLotter's sign-up form and that country's tax and gambling advertising rules. The text must say what we couldn't confirm and never claim that playing is legal without a source.
- **Adding guides from `content/`:** `php artisan pages:add-from-content {slug...}` (from a checkout) adds guides and Spanish lottery texts listed in `publish-meta.json` as unpublished drafts, and leaves existing pages alone. `--type=lottery_es` adds every page of that type, `--publish` adds them published, and `--dry-run` shows what it would do.
- **`{hotcold}` token:** on lottery CMS pages it renders a live hot/cold numbers summary (`components/hot-cold-summary.tsx`) from `number_stats`. Reviews use it instead of hand-written stats. It's not part of the default layout.
- **Play links for products not in `lotteries`:** `EXTRA_PLAY_PATHS` in `frontend/lib/thelotter.ts` (e.g. `/go/spanish-loteria-de-navidad/...` for the Christmas raffle, which lives under theLotter's `/online-raffle/`).
- **"More lotteries" links:** every lottery page links to the next 8 in the list (`views/lottery-page.tsx`), wrapping round, so search engines reach the small ones from several pages.
- **Lotteries without live data:** 14 lotteries theLotter doesn't sell (Baloto, UK Lotto, German Lotto, ...) have a written page only: no `thelotter_slug`, so no scraping, play button or results page. `hasLiveData` in `frontend/lib/results.ts` hides the empty parts. Their texts are `content/lotteries/*.html`, and the lottery details sit under `lottery` in `content/publish-meta.json`.
- **Tris Clásico** (Mexico) is sold by theLotter but also has a written page only, on purpose: its results are five ordered digits with repeats, which the checker and number counts can't handle. Its play link comes from `EXTRA_PLAY_PATHS`. Don't give it a `thelotter_slug`.
- **Adding lotteries:** `php artisan lotteries:add-from-content` (from a checkout, not Render: `content/` isn't in the Docker image) adds any listed there that don't exist yet, with their pages. It leaves existing ones alone. `--replace-pages` also replaces written pages that already exist, after saving the old ones to `backend/storage/app/page-backups/`. `--dry-run` shows what it would do.
- **Source HTML for written content** (reviews, guides, posts) lives in `content/`, with titles and descriptions in `content/publish-meta.json`. A quarterly scheduled task in the Claude app ("Quarterly fact check: lottery reviews and guides", 1 Mar/Jun/Sep/Dec) re-checks dated facts and drafts edits there; it never publishes.

## Database / tests

- `thelotter_slug`, `thelotter_id` and `jackpot_usd` were added to production by hand. Migration `2026_12_14_000000_sync_thelotter_columns...` adds them only if missing, so it's a no-op on production.
- `lottery_draws.draw_time` (migration `2026_12_26_000000_add_draw_time...`) must exist in production **before** the code that uses it is deployed, because the API sorts by it.
- `link_clicks.gesture` and `visitor` (migration `2026_12_27_000000_add_visitor...`) must also exist in production **before** their code is deployed, or clicks aren't saved.
- `page_views` (migration `2026_12_27_010000_create_page_views...`) must exist in production before its code is deployed. Run migrations there one at a time with `--path`.
- `php artisan test` uses in-memory SQLite (phpunit.xml), so it never touches the live DB.

## Known loose ends

- `C:\Users\jeffe` has a stray `package.json` and `node_modules` (two Supabase packages, from an `npm install` run in the home folder). Its `package-lock.json` was removed, which stops the Next.js "lockfile outside the repo" warning. Running `npm install` there again would bring the warning back.
