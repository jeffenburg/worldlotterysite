import { TaxPage, taxMetadata } from '@/views/tax-page'

export const generateMetadata = () => taxMetadata('en')

export default function Page() {
  return <TaxPage locale="en" />
}
