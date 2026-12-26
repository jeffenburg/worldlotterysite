import { countryCode } from '@/lib/flags'
import { countryName, type Locale } from '@/lib/i18n'

const SIZES = {
  sm: 20,
  md: 24,
  lg: 32,
}

export function RoundFlag({
  country,
  size = 'md',
  locale = 'en',
}: {
  country: string | null | undefined
  size?: keyof typeof SIZES
  locale?: Locale
}) {
  const px = SIZES[size]

  return (
    <span
      className={`fi fi-${countryCode(country)} inline-block shrink-0 rounded-full ring-1 ring-black/5`}
      style={{ width: px, height: px, backgroundSize: 'cover', backgroundPosition: 'center' }}
      title={country ? countryName(country, locale) : undefined}
    />
  )
}

