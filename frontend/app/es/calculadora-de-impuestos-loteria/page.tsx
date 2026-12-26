import { TaxPage, taxMetadata } from '@/views/tax-page'

export const generateMetadata = () => taxMetadata('es')

export default function Page() {
  return <TaxPage locale="es" />
}
