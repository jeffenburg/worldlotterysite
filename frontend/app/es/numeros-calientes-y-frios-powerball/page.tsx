import { PowerballHotColdPage, hotColdMetadata } from '@/views/powerball-hot-cold-page'

export const generateMetadata = () => hotColdMetadata('es')

export default function Page() {
  return <PowerballHotColdPage locale="es" />
}
