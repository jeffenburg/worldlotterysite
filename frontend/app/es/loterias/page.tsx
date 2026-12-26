import { LotteriesPage, lotteriesMetadata } from '@/views/lotteries-page'

export const metadata = lotteriesMetadata('es')

export default async function Page({ searchParams }: { searchParams: Promise<{ country?: string }> }) {
  return <LotteriesPage locale="es" country={(await searchParams).country} />
}
