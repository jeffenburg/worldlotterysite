import { HotColdPage, hotColdMetadata } from '@/views/hot-cold-page'

export const generateMetadata = () => hotColdMetadata('es', 'franceLoto')

export default function Page() {
  return <HotColdPage locale="es" gameKey="franceLoto" />
}
