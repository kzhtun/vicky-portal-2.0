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

/**
 * Request context flag set by `runWorkflow()` (src/server/services/workflow.ts).
 * Some records and fields (statuses, amounts, invoice numbers) may only be written by a
 * service — never by a plain admin edit or the REST API.
 */
export const WORKFLOW_CONTEXT = 'workflow'

export const isWorkflow = (req: { context?: Record<string, unknown> }): boolean =>
  req.context?.[WORKFLOW_CONTEXT] === true

/** Collection access: staff, and only from inside a service. */
export const staffWorkflowOnly: Access = ({ req }) => isStaff(req.user) && isWorkflow(req)

/** Field access: only from inside a service. */
export const workflowFieldOnly: FieldAccess = ({ req }) => isWorkflow(req)

/** Collection access: staff see everything; a member sees records where `field` is themselves. */
export const staffOrOwner =
  (field: string): Access =>
  ({ req: { user } }) => {
    if (!user) return false
    if (isStaff(user)) return true
    return { [field]: { equals: user.id } }
  }
