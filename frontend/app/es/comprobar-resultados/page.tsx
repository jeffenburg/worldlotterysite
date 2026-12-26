import { CheckerPage, checkerMetadata } from '@/views/checker-page'

type Props = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }

export const generateMetadata = ({ searchParams }: Props) => checkerMetadata('es', searchParams)

export default function Page({ searchParams }: Props) {
  return <CheckerPage locale="es" searchParams={searchParams} />
}
