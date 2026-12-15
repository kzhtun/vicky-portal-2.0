import { describe, expect, it } from 'vitest'

import { homePathFor, isSafeNextPath, postLoginPath } from './auth-redirect'

const member = { role: 'member' as const }
const admin = { role: 'admin' as const }
const finance = { role: 'finance' as const }

describe('homePathFor', () => {
  it('sends members to /home and staff to /admin', () => {
    expect(homePathFor(member)).toBe('/home')
    expect(homePathFor(admin)).toBe('/admin')
    expect(homePathFor(finance)).toBe('/admin')
  })
})

describe('isSafeNextPath', () => {
  it.each(['/home', '/courses?tab=events', '/account/status'])('accepts %s', (p) => {
    expect(isSafeNextPath(p)).toBe(true)
  })

  it.each([
    'https://evil.example',
    '//evil.example',
    '/\\evil.example',
    'home',
    '/home\nSet-Cookie:x',
    '',
    undefined,
    null,
    42,
  ])('rejects %s', (p) => {
    expect(isSafeNextPath(p)).toBe(false)
  })
})

describe('postLoginPath', () => {
  it('defaults to the role home', () => {
    expect(postLoginPath(member)).toBe('/home')
    expect(postLoginPath(finance)).toBe('/admin')
  })

  it('lets members return to a member page', () => {
    expect(postLoginPath(member, '/courses')).toBe('/courses')
  })

  it('never sends members to /admin, /login or /api', () => {
    expect(postLoginPath(member, '/admin')).toBe('/home')
    expect(postLoginPath(member, '/admin/collections/users')).toBe('/home')
    expect(postLoginPath(member, '/login')).toBe('/home')
    expect(postLoginPath(member, '/api/users/me')).toBe('/home')
  })

  it('keeps staff in the admin', () => {
    expect(postLoginPath(admin, '/admin/collections/users')).toBe('/admin/collections/users')
    expect(postLoginPath(admin, '/home')).toBe('/admin')
    expect(postLoginPath(finance, '//evil.example')).toBe('/admin')
  })

  it('does not treat /administrator as the admin', () => {
    expect(postLoginPath(admin, '/administrator')).toBe('/admin')
  })
})
