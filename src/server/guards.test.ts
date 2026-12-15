import { beforeEach, describe, expect, it, vi } from 'vitest'

/** Thrown by the mocked `redirect()` so tests can read where the guard sent the user. */
class Redirect extends Error {
  constructor(public url: string) {
    super(`redirect:${url}`)
  }
}

const auth = vi.fn()

vi.mock('next/headers', () => ({ headers: async () => new Headers() }))
vi.mock('next/navigation', () => ({
  redirect: (url: string) => {
    throw new Redirect(url)
  },
}))
vi.mock('@/server/payload', () => ({ getPayloadClient: async () => ({ auth }) }))

const { getCurrentUser, requireActiveMember, requireRole, requireUser } = await import('./guards')

const user = (role: 'member' | 'admin' | 'finance' | null) => ({
  id: 1,
  email: `${role}@sample.test`,
  collection: 'users',
  role,
})

const loggedInAs = (u: unknown) => auth.mockResolvedValue({ user: u })

/** Runs a guard and returns the redirect target, or null if it let the user through. */
const redirectOf = async (run: () => Promise<unknown>): Promise<string | null> => {
  try {
    await run()
    return null
  } catch (e) {
    if (e instanceof Redirect) return e.url
    throw e
  }
}

beforeEach(() => auth.mockReset())

describe('getCurrentUser', () => {
  it('returns null when nobody is logged in', async () => {
    loggedInAs(null)
    expect(await getCurrentUser()).toBeNull()
  })

  it('ignores sessions from other auth collections', async () => {
    loggedInAs({ ...user('admin'), collection: 'other' })
    expect(await getCurrentUser()).toBeNull()
  })

  it('returns the users-collection user', async () => {
    loggedInAs(user('member'))
    expect(await getCurrentUser()).toMatchObject({ role: 'member' })
  })
})

describe('requireUser', () => {
  it('sends guests to /login', async () => {
    loggedInAs(null)
    expect(await redirectOf(() => requireUser())).toBe('/login')
  })

  it('keeps the page to come back to in ?next=', async () => {
    loggedInAs(null)
    expect(await redirectOf(() => requireUser('/account/appearance'))).toBe(
      '/login?next=%2Faccount%2Fappearance',
    )
  })

  it('lets any logged-in user through', async () => {
    for (const role of ['member', 'admin', 'finance'] as const) {
      loggedInAs(user(role))
      expect(await redirectOf(() => requireUser())).toBeNull()
    }
  })
})

describe('requireRole', () => {
  it('lets a user with an allowed role through', async () => {
    loggedInAs(user('finance'))
    expect(await redirectOf(() => requireRole(['admin', 'finance']))).toBeNull()
  })

  it('sends staff on a member-only page to /admin', async () => {
    for (const role of ['admin', 'finance'] as const) {
      loggedInAs(user(role))
      expect(await redirectOf(() => requireRole(['member']))).toBe('/admin')
    }
  })

  it('sends a member on a staff-only page to /home', async () => {
    loggedInAs(user('member'))
    expect(await redirectOf(() => requireRole(['admin']))).toBe('/home')
  })

  it('refuses finance on an admin-only page', async () => {
    loggedInAs(user('finance'))
    expect(await redirectOf(() => requireRole(['admin']))).toBe('/admin')
  })

  it('refuses a user with no role', async () => {
    loggedInAs(user(null))
    expect(await redirectOf(() => requireRole(['member']))).toBe('/home')
  })

  it('sends guests to /login first', async () => {
    loggedInAs(null)
    expect(await redirectOf(() => requireRole(['member'], '/courses'))).toBe(
      '/login?next=%2Fcourses',
    )
  })
})

describe('requireActiveMember (stub until Slice 2)', () => {
  it('lets members through', async () => {
    loggedInAs(user('member'))
    expect(await redirectOf(() => requireActiveMember())).toBeNull()
  })

  it('sends admin and finance to /admin', async () => {
    for (const role of ['admin', 'finance'] as const) {
      loggedInAs(user(role))
      expect(await redirectOf(() => requireActiveMember('/home'))).toBe('/admin')
    }
  })

  it('sends guests to /login with next', async () => {
    loggedInAs(null)
    expect(await redirectOf(() => requireActiveMember('/home'))).toBe('/login?next=%2Fhome')
  })
})
