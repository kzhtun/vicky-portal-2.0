/**
 * Switchable accent colours for the member/public app (Account → Appearance).
 * Colours themselves live in globals.css (`[data-accent=…]`); this file is the list + pure helpers.
 * Saved per browser in localStorage (per-user saving comes later — see DECISIONS).
 */
export const ACCENTS = [
  { id: 'indigo', label: 'Indigo', swatch: '#5856d6' },
  { id: 'emerald', label: 'Emerald', swatch: '#1e7b34' },
  { id: 'gold', label: 'Gold', swatch: '#8f6400' },
  { id: 'burgundy', label: 'Burgundy', swatch: '#a3214a' },
] as const

export type Accent = (typeof ACCENTS)[number]['id']

export const DEFAULT_ACCENT: Accent = 'indigo'

export const ACCENT_STORAGE_KEY = 'vd-accent'

export const isAccent = (value: unknown): value is Accent =>
  typeof value === 'string' && ACCENTS.some((a) => a.id === value)

/** Unknown / missing / tampered stored values fall back to the default accent. */
export const resolveAccent = (value: unknown): Accent => (isAccent(value) ? value : DEFAULT_ACCENT)

/**
 * Inline script run in <head> before first paint so the saved accent is applied without a flash.
 * Kept tiny and self-contained (it is stringified into the page).
 */
export const accentInitScript = `(function(){try{var a=localStorage.getItem(${JSON.stringify(
  ACCENT_STORAGE_KEY,
)});var ok=${JSON.stringify(ACCENTS.map((a) => a.id))};document.documentElement.dataset.accent=ok.indexOf(a)>-1?a:${JSON.stringify(
  DEFAULT_ACCENT,
)}}catch(e){document.documentElement.dataset.accent=${JSON.stringify(DEFAULT_ACCENT)}}})()`
