import { HotColdPage, hotColdMetadata } from '@/views/hot-cold-page'

export const generateMetadata = () => hotColdMetadata('en', 'franceLoto')

export default function Page() {
  return <HotColdPage locale="en" gameKey="franceLoto" />
}
