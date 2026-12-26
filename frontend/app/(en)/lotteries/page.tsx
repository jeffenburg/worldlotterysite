import { LotteriesPage, lotteriesMetadata } from '@/views/lotteries-page'

export const metadata = lotteriesMetadata('en')

export default async function Page({ searchParams }: { searchParams: Promise<{ country?: string }> }) {
  return <LotteriesPage locale="en" country={(await searchParams).country} />
}
