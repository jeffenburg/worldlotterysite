import { HotColdPage, hotColdMetadata } from '@/views/hot-cold-page'

export const generateMetadata = () => hotColdMetadata('es', 'otoslotto')

export default function Page() {
  return <HotColdPage locale="es" gameKey="otoslotto" />
}
