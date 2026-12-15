import type { Access, FieldAccess } from 'payload'

import { isAdmin, isStaff } from '@/lib/roles'

/** Collection access: admin only. */
export const adminOnly: Access = ({ req: { user } }) => isAdmin(user)

/** Collection access: admin or finance. */
export const staffOnly: Access = ({ req: { user } }) => isStaff(user)

/** Collection access: staff see everything; a logged-in user sees only their own record. */
export const staffOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  if (isStaff(user)) return true
  return { id: { equals: user.id } }
}

/** Collection access: admin changes anyone; a logged-in user changes only their own record. */
export const adminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  if (isAdmin(user)) return true
  return { id: { equals: user.id } }
}

/** Field access: admin only. */
export const adminFieldOnly: FieldAccess = ({ req: { user } }) => isAdmin(user)
