import type { Locale } from '@/lib/i18n'
import { en, type Messages } from './en'
import { es } from './es'

export const messages = (locale: Locale): Messages => (locale === 'es' ? es : en)
