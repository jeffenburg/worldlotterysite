import { JackpotsPage, jackpotsMetadata } from '@/views/jackpots-page'

export const generateMetadata = () => jackpotsMetadata('en')

export default function Page() {
  return <JackpotsPage locale="en" />
}
