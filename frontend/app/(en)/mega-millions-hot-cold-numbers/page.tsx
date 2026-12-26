import { HotColdPage, hotColdMetadata } from '@/views/hot-cold-page'

export const generateMetadata = () => hotColdMetadata('en', 'megaMillions')

export default function Page() {
  return <HotColdPage locale="en" gameKey="megaMillions" />
}
