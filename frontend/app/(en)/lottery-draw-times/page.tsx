import { DrawTimesPage, drawTimesMetadata } from '@/views/draw-times-page'

export const generateMetadata = () => drawTimesMetadata('en')

export default function Page() {
  return <DrawTimesPage locale="en" />
}
