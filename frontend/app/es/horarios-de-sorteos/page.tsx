import { DrawTimesPage, drawTimesMetadata } from '@/views/draw-times-page'

export const generateMetadata = () => drawTimesMetadata('es')

export default function Page() {
  return <DrawTimesPage locale="es" />
}
