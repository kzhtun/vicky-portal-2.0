/**
 * Membership period rules (pure). A paid membership runs one year.
 * Renewing early adds the year on top of the current expiry, so members never lose days;
 * renewing after expiry starts the year from the payment date.
 */

/** Same calendar date one year later (UTC). 29 Feb → 28 Feb. */
export const addOneYear = (date: Date): Date => {
  const next = new Date(date)
  next.setUTCFullYear(date.getUTCFullYear() + 1)
  // 29 Feb + 1 year rolls to 1 Mar — clamp back to 28 Feb.
  if (next.getUTCMonth() !== date.getUTCMonth()) next.setUTCDate(0)
  return next
}

export const addDays = (date: Date, days: number): Date => new Date(date.getTime() + days * 86_400_000)

export type MembershipPeriod = { startDate: Date; expiryDate: Date }

/**
 * Period after a confirmed payment.
 * - First payment, or membership already expired → starts on `paidAt`.
 * - Still running (expiry in the future) → keeps its start, expiry moves one year on from the old expiry.
 */
export const nextMembershipPeriod = (
  paidAt: Date,
  current?: { startDate?: Date | null; expiryDate?: Date | null },
): MembershipPeriod => {
  const expiry = current?.expiryDate
  if (expiry && expiry.getTime() > paidAt.getTime()) {
    return { startDate: current?.startDate ?? paidAt, expiryDate: addOneYear(expiry) }
  }
  return { startDate: paidAt, expiryDate: addOneYear(paidAt) }
}
