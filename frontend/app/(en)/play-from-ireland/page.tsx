import { COUNTRY_GUIDES } from '@/lib/country-guides'
import { CountryGuidePage, countryGuideMetadata } from '@/views/country-guide-page'

export const metadata = countryGuideMetadata(COUNTRY_GUIDES.ireland)

export default function Page() {
  return <CountryGuidePage guide={COUNTRY_GUIDES.ireland} />
}
