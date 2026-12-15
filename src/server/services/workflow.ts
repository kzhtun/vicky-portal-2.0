import {
  commitTransaction,
  createLocalReq,
  initTransaction,
  killTransaction,
  type Payload,
  type PayloadRequest,
} from 'payload'

import { WORKFLOW_CONTEXT } from '@/access/roles'
import type { User } from '@/payload-types'

/** A business-rule error with a message that is safe to show to staff or members. */
export class WorkflowError extends Error {
  override name = 'WorkflowError'
}

/**
 * Runs a multi-step business operation for `user` in ONE database transaction.
 * Every Payload call inside `fn` must pass the given `req` (and `overrideAccess: false`), so
 * access rules still apply for `user` and all writes commit or roll back together.
 * The request is marked as a workflow, which unlocks service-only fields (status, amounts…).
 * Send emails only after this returns.
 */
export async function runWorkflow<T>(payload: Payload, user: User, fn: (req: PayloadRequest) => Promise<T>): Promise<T> {
  const req = await createLocalReq({ user: { ...user, collection: 'users' }, context: { [WORKFLOW_CONTEXT]: true } }, payload)
  const started = await initTransaction(req)
  try {
    const result = await fn(req)
    if (started) await commitTransaction(req)
    return result
  } catch (error) {
    if (started) await killTransaction(req)
    throw error
  }
}

/** Options every Payload call inside a workflow should spread in. */
export const asUser = (req: PayloadRequest) => ({ req, user: req.user, overrideAccess: false as const })
