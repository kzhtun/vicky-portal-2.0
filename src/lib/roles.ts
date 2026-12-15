/**
 * User roles and pure role checks. Used by collection access rules (src/access)
 * and page guards (src/server/guards.ts). Keep this file free of Payload imports
 * so it can be unit-tested.
 */
export const ROLES = ['member', 'admin', 'finance'] as const
export type Role = (typeof ROLES)[number]

/** Roles allowed into the Payload admin at /admin. */
export const STAFF_ROLES: readonly Role[] = ['admin', 'finance']

type MaybeUser = { role?: string | null } | null | undefined

export const hasRole = (user: MaybeUser, ...roles: Role[]): boolean =>
  !!user?.role && (roles as string[]).includes(user.role)

export const isAdmin = (user: MaybeUser): boolean => hasRole(user, 'admin')

export const isFinance = (user: MaybeUser): boolean => hasRole(user, 'finance')

/** Admin or finance — may open /admin. */
export const isStaff = (user: MaybeUser): boolean => hasRole(user, ...STAFF_ROLES)

export const isMember = (user: MaybeUser): boolean => hasRole(user, 'member')
