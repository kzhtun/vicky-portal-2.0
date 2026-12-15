/**
 * Money helpers. All amounts are integer cents (S$368.00 = 36800); format as S$ only in the UI.
 * Pure functions — no Payload imports — so they can be unit-tested and used in client components.
 */

export type Cents = number

export const isCents = (value: unknown): value is Cents =>
  typeof value === 'number' && Number.isSafeInteger(value)

const assertCents = (cents: number): void => {
  if (!isCents(cents)) throw new TypeError(`Expected integer cents, got ${cents}`)
}

/** 36800 → "S$368.00", 166800 → "S$1,668.00", -150 → "-S$1.50". */
export const formatSGD = (cents: Cents): string => {
  assertCents(cents)
  const sign = cents < 0 ? '-' : ''
  const abs = Math.abs(cents)
  const dollars = Math.floor(abs / 100).toLocaleString('en-SG')
  const rest = String(abs % 100).padStart(2, '0')
  return `${sign}S$${dollars}.${rest}`
}

/** 36800 → "368.00" — the plain text shown in an amount input. */
export const centsToInput = (cents: Cents): string => {
  assertCents(cents)
  const sign = cents < 0 ? '-' : ''
  const abs = Math.abs(cents)
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, '0')}`
}

/**
 * Parses a typed S$ amount into cents without floating-point maths.
 * Accepts "368", "368.5", "1,668.00", " S$ 1668 ". Returns null for anything else
 * (empty, negative, more than 2 decimals, letters).
 */
export const parseDollarsToCents = (input: string): Cents | null => {
  const text = input.trim().replace(/^S\$\s*/i, '').replace(/^\$\s*/, '')
  const match = /^(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{0,2}))?$/.exec(text)
  if (!match) return null
  const dollars = Number(match[1].replaceAll(',', ''))
  const cents = Number((match[2] ?? '').padEnd(2, '0'))
  const total = dollars * 100 + cents
  return Number.isSafeInteger(total) ? total : null
}

/** a × b / c rounded half-up, in integers (no float rounding errors). Inputs must be ≥ 0. */
export const mulDivRound = (a: number, b: number, c: number): number => {
  const n = BigInt(a) * BigInt(b)
  const d = BigInt(c)
  const q = n / d
  return Number(2n * (n % d) >= d ? q + 1n : q)
}
