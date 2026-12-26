import { JackpotsPage, jackpotsMetadata } from '@/views/jackpots-page'

export const generateMetadata = () => jackpotsMetadata('es')

export default function Page() {
  return <JackpotsPage locale="es" />
}
