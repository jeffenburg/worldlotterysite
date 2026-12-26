import type { CSSProperties } from 'react'

// Deterministic accent color system — each lottery gets a consistent accent
// across the whole site, derived from its slug. Class names are written out
// in full (never templated) so Tailwind's scanner can pick them up.

export interface Accent {
  name: string
  solid: string // background fill for buttons / icon chips
  solidHover: string
  text: string // accent-colored text
  soft: string // pale card tint background
  softBorder: string // pale card border
  ring: string
  hex: string // bright colour for glossy balls / spheres
  from: string // gradient start for solid accent panels (white text sits on these)
  to: string // gradient end
}

const ACCENTS: Accent[] = [
  {
    name: 'coral',
    solid: 'bg-rose-500',
    solidHover: 'hover:bg-rose-600',
    text: 'text-rose-600',
    soft: 'bg-rose-50',
    softBorder: 'border-rose-200',
    ring: 'ring-rose-300',
    hex: '#f43f5e',
    from: '#e11d48',
    to: '#881337',
  },
  {
    name: 'teal',
    solid: 'bg-teal-500',
    solidHover: 'hover:bg-teal-600',
    text: 'text-teal-600',
    soft: 'bg-teal-50',
    softBorder: 'border-teal-200',
    ring: 'ring-teal-300',
    hex: '#14b8a6',
    from: '#0d9488',
    to: '#134e4a',
  },
  {
    name: 'indigo',
    solid: 'bg-indigo-500',
    solidHover: 'hover:bg-indigo-600',
    text: 'text-indigo-600',
    soft: 'bg-indigo-50',
    softBorder: 'border-indigo-200',
    ring: 'ring-indigo-300',
    hex: '#6366f1',
    from: '#4f46e5',
    to: '#312e81',
  },
  {
    name: 'amber',
    solid: 'bg-amber-500',
    solidHover: 'hover:bg-amber-600',
    text: 'text-amber-600',
    soft: 'bg-amber-50',
    softBorder: 'border-amber-200',
    ring: 'ring-amber-300',
    hex: '#f59e0b',
    from: '#d97706',
    to: '#7c2d12',
  },
  {
    name: 'grass',
    solid: 'bg-emerald-500',
    solidHover: 'hover:bg-emerald-600',
    text: 'text-emerald-600',
    soft: 'bg-emerald-50',
    softBorder: 'border-emerald-200',
    ring: 'ring-emerald-300',
    hex: '#10b981',
    from: '#059669',
    to: '#064e3b',
  },
  {
    name: 'berry',
    solid: 'bg-pink-500',
    solidHover: 'hover:bg-pink-600',
    text: 'text-pink-600',
    soft: 'bg-pink-50',
    softBorder: 'border-pink-200',
    ring: 'ring-pink-300',
    hex: '#ec4899',
    from: '#db2777',
    to: '#831843',
  },
  {
    name: 'sky',
    solid: 'bg-sky-500',
    solidHover: 'hover:bg-sky-600',
    text: 'text-sky-600',
    soft: 'bg-sky-50',
    softBorder: 'border-sky-200',
    ring: 'ring-sky-300',
    hex: '#0ea5e9',
    from: '#0284c7',
    to: '#0c4a6e',
  },
  {
    name: 'sunset',
    solid: 'bg-orange-500',
    solidHover: 'hover:bg-orange-600',
    text: 'text-orange-600',
    soft: 'bg-orange-50',
    softBorder: 'border-orange-200',
    ring: 'ring-orange-300',
    hex: '#f97316',
    from: '#ea580c',
    to: '#7c2d12',
  },
]

// Hot and cold numbers: red for hot, blue for cold, whatever the lottery's own accent is.
export const HOT_ACCENT = ACCENTS.find((a) => a.name === 'coral')!
export const COLD_ACCENT = ACCENTS.find((a) => a.name === 'sky')!

export const GOLD_HEX = '#f5b301'

// Colours used for purely decorative spheres (hero, 404 page).
export const SPHERE_HEXES = ACCENTS.map((a) => a.hex)

function hash(input: string): number {
  let h = 0
  for (let i = 0; i < input.length; i++) {
    h = (h << 5) - h + input.charCodeAt(i)
    h |= 0
  }
  return Math.abs(h)
}

export function accentFor(seed: string): Accent {
  return ACCENTS[hash(seed) % ACCENTS.length]
}

// Inline style that feeds an accent into the .ball / .sphere CSS and the gradient panels.
export function accentVars(accent: Accent): CSSProperties {
  return {
    '--ball': accent.hex,
    '--accent-from': accent.from,
    '--accent-to': accent.to,
  } as CSSProperties
}

// Background for a solid accent panel: diagonal gradient plus a soft light bloom.
export function accentPanelStyle(accent: Accent): CSSProperties {
  return {
    ...accentVars(accent),
    backgroundImage: `radial-gradient(120% 90% at 85% 0%, rgb(255 255 255 / 0.22), transparent 55%), linear-gradient(140deg, ${accent.from}, ${accent.to})`,
  }
}
