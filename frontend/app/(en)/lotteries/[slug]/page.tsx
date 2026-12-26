import { LotteryPage, lotteryMetadata } from '@/views/lottery-page'

type Props = { params: Promise<{ slug: string }> }

// No pages are built ahead of time: each one is built on its first visit, then served from the
// cache and rebuilt in the background at most every 5 minutes (ISR; see API_REVALIDATE_SECONDS).
export function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: Props) {
  return lotteryMetadata('en', (await params).slug)
}

export default async function Page({ params }: Props) {
  return <LotteryPage locale="en" slug={(await params).slug} />
}
