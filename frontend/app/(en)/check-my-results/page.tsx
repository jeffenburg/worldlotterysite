import { CheckerPage, checkerMetadata } from '@/views/checker-page'

type Props = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }

export const generateMetadata = ({ searchParams }: Props) => checkerMetadata('en', searchParams)

export default function Page({ searchParams }: Props) {
  return <CheckerPage locale="en" searchParams={searchParams} />
}
