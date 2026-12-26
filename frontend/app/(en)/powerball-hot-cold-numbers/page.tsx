import { PowerballHotColdPage, hotColdMetadata } from '@/views/powerball-hot-cold-page'

export const generateMetadata = () => hotColdMetadata('en')

export default function Page() {
  return <PowerballHotColdPage locale="en" />
}
