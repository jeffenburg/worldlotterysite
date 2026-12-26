import { HotColdPage, hotColdMetadata } from '@/views/hot-cold-page'

export const generateMetadata = () => hotColdMetadata('en', 'otoslotto')

export default function Page() {
  return <HotColdPage locale="en" gameKey="otoslotto" />
}
