import { HotColdPage, hotColdMetadata } from '@/views/hot-cold-page'

export const generateMetadata = () => hotColdMetadata('es', 'powerball')

export default function Page() {
  return <HotColdPage locale="es" gameKey="powerball" />
}
