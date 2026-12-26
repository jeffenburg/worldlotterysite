import { ResultsPage, resultsMetadata } from '@/views/results-page'

export const metadata = resultsMetadata('en')

export default function Page() {
  return <ResultsPage locale="en" />
}
