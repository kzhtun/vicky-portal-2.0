import { isStaff } from '@/lib/roles'

type MaybeUser = Parameters<typeof isStaff>[0]

export const MEMBER_HOME = '/home'
export const STAFF_HOME = '/admin'
export const LOGIN_PATH = '/login'

/** Where a user lands after logging in (or when they open a page that is not for their role). */
export const homePathFor = (user: MaybeUser): string => (isStaff(user) ? STAFF_HOME : MEMBER_HOME)

/**
 * Only same-site relative paths are accepted as `next` — blocks open redirects
 * (`//evil.com`, `/\evil.com`, `https://…`) and control characters.
 */
export const isSafeNextPath = (next: unknown): next is string =>
  typeof next === 'string' &&
  next.startsWith('/') &&
  !next.startsWith('//') &&
  !next.startsWith('/\\') &&
  !/[\u0000-\u001f\\]/.test(next)

const isUnder = (path: string, prefix: string) =>
  path === prefix || path.startsWith(`${prefix}/`) || path.startsWith(`${prefix}?`)

/**
 * Destination after a successful login.
 * Staff always go to the admin (Payload) unless `next` is an admin page.
 * Members go to `next` if it is a safe member path, otherwise `/home`; never `/admin` or `/login`.
 */
export const postLoginPath = (user: MaybeUser, next?: unknown): string => {
  const home = homePathFor(user)
  if (!isSafeNextPath(next)) return home
  if (isStaff(user)) return isUnder(next, STAFF_HOME) ? next : home
  if (isUnder(next, STAFF_HOME) || isUnder(next, LOGIN_PATH) || isUnder(next, '/api')) return home
  return next
}
