import { HotColdPage, hotColdMetadata } from '@/views/hot-cold-page'

export const generateMetadata = () => hotColdMetadata('es', 'megaMillions')

export default function Page() {
  return <HotColdPage locale="es" gameKey="megaMillions" />
}
