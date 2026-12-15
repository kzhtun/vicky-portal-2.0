import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { cache } from 'react'

import type { User } from '@/payload-types'
import { homePathFor, LOGIN_PATH } from '@/lib/auth-redirect'
import { hasRole, type Role } from '@/lib/roles'
import { getPayloadClient } from '@/server/payload'

/** The logged-in user from the Payload session cookie, or null. Cached per request. */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  return user && user.collection === 'users' ? (user as User) : null
})

/** Logged-in user, or redirect to /login (with `next` so they come back). */
export async function requireUser(next?: string): Promise<User> {
  const user = await getCurrentUser()
  if (!user) redirect(next ? `${LOGIN_PATH}?next=${encodeURIComponent(next)}` : LOGIN_PATH)
  return user
}

/** Logged-in user with one of `roles`; anyone else is sent to their own home. */
export async function requireRole(roles: Role[], next?: string): Promise<User> {
  const user = await requireUser(next)
  if (!hasRole(user, ...roles)) redirect(homePathFor(user))
  return user
}

/**
 * Gate for `(member)` pages and member actions.
 * Stub until memberships exist (Slice 2): only checks login + role `member`.
 */
export async function requireActiveMember(next?: string): Promise<User> {
  return requireRole(['member'], next)
}
