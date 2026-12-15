import { describe, expect, it } from 'vitest'

import { isNavActive } from '@/components/app/member-nav'

import { displayName, firstName, initials } from './display-name'

describe('display name helpers', () => {
  it('prefers the full name', () => {
    expect(displayName({ fullName: '  Sample Member ', email: 'member@sample.test' })).toBe('Sample Member')
    expect(firstName({ fullName: 'Sample Member' })).toBe('Sample')
    expect(initials({ fullName: 'Sample Middle Member' })).toBe('SM')
  })

  it('falls back to the email name', () => {
    expect(displayName({ fullName: '', email: 'member@sample.test' })).toBe('member')
    expect(initials({ fullName: null, email: 'kevin@example.test' })).toBe('K')
    expect(initials({ email: 'sample.member@example.test' })).toBe('SM')
  })

  it('never returns an empty name', () => {
    expect(displayName({})).toBe('Member')
    expect(initials({})).toBe('M')
  })
})

describe('isNavActive', () => {
  it('matches the tab and its sub-pages only', () => {
    expect(isNavActive('/account', '/account')).toBe(true)
    expect(isNavActive('/account/appearance', '/account')).toBe(true)
    expect(isNavActive('/accounts', '/account')).toBe(false)
    expect(isNavActive('/home', '/account')).toBe(false)
  })
})
