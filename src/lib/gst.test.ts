import { describe, expect, it } from 'vitest'

import { calculateGst, rateToBasisPoints } from './gst'

describe('calculateGst — GST-inclusive prices', () => {
  it('Ordinary S$368 at 9%', () => {
    // 368 × 9/109 = 30.385… → S$30.39
    expect(calculateGst(36800, 9, true)).toEqual({ subtotal: 33761, gst: 3039, total: 36800 })
  })

  it('VIP S$1,668 at 9%', () => {
    // 1668 × 9/109 = 137.724… → S$137.72
    expect(calculateGst(166800, 9, true)).toEqual({ subtotal: 153028, gst: 13772, total: 166800 })
  })

  it('subtotal + GST always equals the total', () => {
    for (const amount of [1, 99, 109, 12345, 36800, 166800, 99999999]) {
      const { subtotal, gst, total } = calculateGst(amount, 9, true)
      expect(subtotal + gst).toBe(total)
      expect(total).toBe(amount)
    }
  })
})

describe('calculateGst — GST added on top', () => {
  it('S$368 + 9%', () => {
    expect(calculateGst(36800, 9, false)).toEqual({ subtotal: 36800, gst: 3312, total: 40112 })
  })

  it('rounds half a cent up', () => {
    // 50 × 9% = 4.5¢ → 5¢
    expect(calculateGst(50, 9, false)).toEqual({ subtotal: 50, gst: 5, total: 55 })
  })
})

describe('calculateGst — edge cases', () => {
  it('0% GST and S$0 amounts', () => {
    expect(calculateGst(36800, 0, true)).toEqual({ subtotal: 36800, gst: 0, total: 36800 })
    expect(calculateGst(0, 9, false)).toEqual({ subtotal: 0, gst: 0, total: 0 })
  })

  it('accepts a rate with decimals', () => {
    expect(calculateGst(10000, 8.5, false).gst).toBe(850)
  })

  it('refuses bad amounts', () => {
    expect(() => calculateGst(368.5, 9, true)).toThrow(RangeError)
    expect(() => calculateGst(-100, 9, true)).toThrow(RangeError)
  })
})

describe('rateToBasisPoints', () => {
  it('converts percent to basis points', () => {
    expect(rateToBasisPoints(9)).toBe(900)
    expect(rateToBasisPoints(8.25)).toBe(825)
  })

  it.each([-1, 101, 9.123, Number.NaN])('refuses %s', (rate) => {
    expect(() => rateToBasisPoints(rate)).toThrow(RangeError)
  })
})
