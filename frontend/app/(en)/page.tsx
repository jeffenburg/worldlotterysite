import type { Metadata } from 'next'
import { alternates } from '@/lib/i18n'
import { HomePage } from '@/views/home-page'

export const metadata: Metadata = {
  alternates: alternates('en', '/'),
}

export default function Page() {
  return <HomePage locale="en" />
}
