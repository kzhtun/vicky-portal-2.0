import { describe, expect, it } from 'vitest'

import { ACCENTS, DEFAULT_ACCENT, accentInitScript, isAccent, resolveAccent } from './accents'

describe('accents', () => {
  it('offers indigo (default), emerald, gold and burgundy', () => {
    expect(ACCENTS.map((a) => a.id)).toEqual(['indigo', 'emerald', 'gold', 'burgundy'])
    expect(DEFAULT_ACCENT).toBe('indigo')
  })

  it('recognises only known accents', () => {
    expect(isAccent('emerald')).toBe(true)
    expect(isAccent('Emerald')).toBe(false)
    expect(isAccent('red')).toBe(false)
    expect(isAccent(null)).toBe(false)
    expect(isAccent(42)).toBe(false)
  })

  it('falls back to the default for unknown stored values', () => {
    expect(resolveAccent('gold')).toBe('gold')
    expect(resolveAccent('"><script>')).toBe('indigo')
    expect(resolveAccent(undefined)).toBe('indigo')
  })

  it('init script applies the saved accent, or the default', () => {
    const run = (stored: string | null) => {
      const html = { dataset: {} as Record<string, string> }
      const storage = { getItem: () => stored }
      new Function('document', 'localStorage', accentInitScript)({ documentElement: html }, storage)
      return html.dataset.accent
    }
    expect(run('burgundy')).toBe('burgundy')
    expect(run('nope')).toBe('indigo')
    expect(run(null)).toBe('indigo')
  })
})
