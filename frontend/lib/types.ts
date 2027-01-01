export interface LotteryDrawNumber {
  id: number
  lottery_draw_id: number
  type: string
  number: number
  position: number
}

export interface LotteryDraw {
  id: number
  lottery_id: number
  draw_date: string
  // Only for lotteries drawn more than once a day: the local time, e.g. "13:00". "2" for a second draw on
  // the same ticket (see SECOND_DRAW in lib/format.ts). Empty for the rest.
  draw_time?: string
  jackpot: string | null
  jackpot_currency: string | null
  source_url: string | null
  numbers?: LotteryDrawNumber[]
  lottery?: Lottery
}

export interface NumberCount {
  number: number
  count: number
}

// How often each number has come up across every stored draw (from /lotteries/{slug}).
export interface NumberStats {
  draw_count: number
  first_draw_date: string | null
  last_draw_date: string | null
  main: NumberCount[]
  bonus: NumberCount[]
}

export interface Lottery {
  id: number
  name: string
  slug: string
  country: string | null
  description: string | null
  jackpot: string | null
  jackpot_currency: string | null
  jackpot_usd: string | null
  next_draw_at: string | null
  active: boolean
  updated_at?: string | null
  thelotter_name: string | null
  thelotter_slug: string | null
  thelotter_id: number | null
  main_numbers_count: number | null
  bonus_numbers_count: number | null
  latest_draw?: LotteryDraw | null
  draws?: LotteryDraw[]
  number_stats?: NumberStats
}

export type PageType = 'guide' | 'guide_es' | 'lottery' | 'lottery_es' | 'homepage'

export interface Page {
  id: number
  title: string
  slug: string
  page_type: PageType
  excerpt: string | null
  content: string | null
  meta_title: string | null
  meta_description: string | null
  active: boolean
  updated_at?: string | null
}

export interface Post {
  id: number
  title: string
  slug: string
  excerpt: string | null
  content: string | null
  image_url: string | null
  meta_title: string | null
  meta_description: string | null
  published_at: string | null
  active: boolean
  updated_at?: string | null
}
