/**
 * GST calculation. The rate always comes from the `settings` global (never hard-coded);
 * amounts are integer cents. GST is rounded to the nearest cent (half up).
 */
import { type Cents, isCents, mulDivRound } from './money'

export type GstBreakdown = {
  /** Amount before GST. */
  subtotal: Cents
  gst: Cents
  /** Amount the customer pays. */
  total: Cents
}

/** 9 → 900 basis points. Accepts up to 2 decimals (e.g. 8.5). */
export const rateToBasisPoints = (ratePercent: number): number => {
  const bp = Math.round(ratePercent * 100)
  if (!Number.isFinite(ratePercent) || ratePercent < 0 || ratePercent > 100 || Math.abs(bp - ratePercent * 100) > 1e-6) {
    throw new RangeError(`GST rate must be 0–100 with at most 2 decimals, got ${ratePercent}`)
  }
  return bp
}

/**
 * Splits a price into subtotal / GST / total.
 * - `inclusive: true`  → `amount` already contains GST (the customer pays `amount`).
 * - `inclusive: false` → GST is added on top of `amount`.
 */
export const calculateGst = (amount: Cents, ratePercent: number, inclusive: boolean): GstBreakdown => {
  if (!isCents(amount) || amount < 0) throw new RangeError(`Amount must be cents ≥ 0, got ${amount}`)
  const bp = rateToBasisPoints(ratePercent)

  if (inclusive) {
    const gst = mulDivRound(amount, bp, 10_000 + bp)
    return { subtotal: amount - gst, gst, total: amount }
  }
  const gst = mulDivRound(amount, bp, 10_000)
  return { subtotal: amount, gst, total: amount + gst }
}
