import { describe, expect, it } from 'vitest'

import { centsToInput, formatSGD, isCents, mulDivRound, parseDollarsToCents } from './money'

describe('formatSGD', () => {
  it.each([
    [36800, 'S$368.00'],
    [166800, 'S$1,668.00'],
    [0, 'S$0.00'],
    [5, 'S$0.05'],
    [123456789, 'S$1,234,567.89'],
    [-150, '-S$1.50'],
  ])('%i → %s', (cents, text) => {
    expect(formatSGD(cents)).toBe(text)
  })

  it('refuses non-integer amounts', () => {
    expect(() => formatSGD(3.5)).toThrow(TypeError)
    expect(() => formatSGD(Number.NaN)).toThrow(TypeError)
  })
})

describe('centsToInput', () => {
  it('gives plain text for an input', () => {
    expect(centsToInput(166800)).toBe('1668.00')
    expect(centsToInput(36850)).toBe('368.50')
    expect(centsToInput(7)).toBe('0.07')
  })
})

describe('parseDollarsToCents', () => {
  it.each([
    ['368', 36800],
    ['368.5', 36850],
    ['368.05', 36805],
    ['368.', 36800],
    ['1,668.00', 166800],
    ['1668', 166800],
    [' S$ 1,668 ', 166800],
    ['$12.30', 1230],
    ['0', 0],
    ['0.1', 10],
  ])('%j → %i', (text, cents) => {
    expect(parseDollarsToCents(text)).toBe(cents)
  })

  it.each(['', ' ', 'abc', '-5', '1.234', '1,66,8', '.5', '1e3', '12 34', 'S$'])('rejects %j', (text) => {
    expect(parseDollarsToCents(text)).toBeNull()
  })

  it('round-trips with centsToInput', () => {
    for (const cents of [0, 1, 99, 100, 36800, 166800, 999999]) {
      expect(parseDollarsToCents(centsToInput(cents))).toBe(cents)
    }
  })
})

describe('isCents', () => {
  it('accepts only safe integers', () => {
    expect(isCents(36800)).toBe(true)
    expect(isCents(368.5)).toBe(false)
    expect(isCents('36800')).toBe(false)
    expect(isCents(null)).toBe(false)
  })
})

describe('mulDivRound', () => {
  it('rounds half up in integers', () => {
    expect(mulDivRound(5, 1, 10)).toBe(1) // 0.5 → 1
    expect(mulDivRound(4, 1, 10)).toBe(0) // 0.4 → 0
    expect(mulDivRound(15, 1, 10)).toBe(2) // 1.5 → 2
  })
})
