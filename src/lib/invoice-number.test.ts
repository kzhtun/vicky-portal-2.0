import { describe, expect, it } from 'vitest'

import { formatInvoiceNumber, nextInvoiceNumber } from './invoice-number'

describe('invoice numbers', () => {
  it('formats prefix, year and a 4-digit running number', () => {
    expect(formatInvoiceNumber(2026, 1)).toBe('VD-2026-0001')
    expect(formatInvoiceNumber(2026, 12345)).toBe('VD-2026-12345')
  })

  it('starts at 0001 each year', () => {
    expect(nextInvoiceNumber(2026)).toBe('VD-2026-0001')
    expect(nextInvoiceNumber(2027, 'VD-2026-0042')).toBe('VD-2027-0001')
  })

  it('continues after the latest number', () => {
    expect(nextInvoiceNumber(2026, 'VD-2026-0042')).toBe('VD-2026-0043')
  })

  it('refuses bad sequences', () => {
    expect(() => formatInvoiceNumber(2026, 0)).toThrow(RangeError)
  })
})
