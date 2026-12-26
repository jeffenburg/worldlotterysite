import { notFound } from 'next/navigation'

// Addresses that match no page. With one root layout per language there is no shared 404 page, so
// this sends them to this language's not-found.tsx.
export default function Missing() {
  notFound()
}
