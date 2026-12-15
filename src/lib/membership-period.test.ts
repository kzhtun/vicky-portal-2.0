import { describe, expect, it } from 'vitest'

import { addDays, addOneYear, nextMembershipPeriod } from './membership-period'

const d = (iso: string) => new Date(iso)

describe('addOneYear', () => {
  it('keeps the calendar date', () => {
    expect(addOneYear(d('2026-12-15T04:00:00Z')).toISOString()).toBe('2027-12-15T04:00:00.000Z')
  })

  it('29 Feb becomes 28 Feb', () => {
    expect(addOneYear(d('2028-02-29T00:00:00Z')).toISOString()).toBe('2029-02-28T00:00:00.000Z')
  })
})

describe('addDays', () => {
  it('adds whole days', () => {
    expect(addDays(d('2026-12-25T00:00:00Z'), 14).toISOString()).toBe('2027-01-08T00:00:00.000Z')
  })
})

describe('nextMembershipPeriod', () => {
  const paidAt = d('2026-12-15T04:00:00Z')

  it('first payment: one year from the payment date', () => {
    expect(nextMembershipPeriod(paidAt)).toEqual({ startDate: paidAt, expiryDate: d('2027-12-15T04:00:00Z') })
  })

  it('early renewal: adds a year on top of the current expiry', () => {
    const current = { startDate: d('2026-03-01T00:00:00Z'), expiryDate: d('2027-03-01T00:00:00Z') }
    expect(nextMembershipPeriod(paidAt, current)).toEqual({
      startDate: current.startDate,
      expiryDate: d('2028-03-01T00:00:00Z'),
    })
  })

  it('late renewal: starts again from the payment date', () => {
    const current = { startDate: d('2025-01-10T00:00:00Z'), expiryDate: d('2026-01-10T00:00:00Z') }
    expect(nextMembershipPeriod(paidAt, current)).toEqual({ startDate: paidAt, expiryDate: d('2027-12-15T04:00:00Z') })
  })
})
