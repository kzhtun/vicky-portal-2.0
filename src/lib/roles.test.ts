import { describe, expect, it } from 'vitest'

import { hasRole, isAdmin, isFinance, isMember, isStaff } from './roles'

const member = { role: 'member' }
const admin = { role: 'admin' }
const finance = { role: 'finance' }

describe('roles', () => {
  it('treats a missing user or role as no role', () => {
    for (const user of [null, undefined, {}, { role: null }, { role: '' }]) {
      expect(isAdmin(user)).toBe(false)
      expect(isStaff(user)).toBe(false)
      expect(isMember(user)).toBe(false)
    }
  })

  it('only admin and finance are staff (can open /admin)', () => {
    expect(isStaff(admin)).toBe(true)
    expect(isStaff(finance)).toBe(true)
    expect(isStaff(member)).toBe(false)
  })

  it('matches each role exactly', () => {
    expect(isAdmin(admin)).toBe(true)
    expect(isAdmin(finance)).toBe(false)
    expect(isFinance(finance)).toBe(true)
    expect(isFinance(admin)).toBe(false)
    expect(isMember(member)).toBe(true)
    expect(isMember(admin)).toBe(false)
  })

  it('rejects unknown roles', () => {
    expect(isStaff({ role: 'superuser' })).toBe(false)
    expect(hasRole({ role: 'Admin' }, 'admin')).toBe(false)
  })

  it('hasRole accepts several roles', () => {
    expect(hasRole(finance, 'admin', 'finance')).toBe(true)
    expect(hasRole(member, 'admin', 'finance')).toBe(false)
  })
})
