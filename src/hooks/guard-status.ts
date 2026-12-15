import { APIError, type CollectionBeforeChangeHook } from 'payload'

import { isWorkflow } from '@/access/roles'
import { canTransition } from '@/lib/status'

type Options<S extends string> = {
  machine: Readonly<Record<S, readonly S[]>>
  /** Status every record starts in when created outside a service. */
  initial: S
  /** Changes staff may make by hand in /admin. Everything else needs a service. */
  manual?: (from: S, to: S) => boolean
}

/**
 * beforeChange hook: refuses status changes the status machine does not allow, and
 * changes made outside a service (unless listed as `manual`).
 */
export const guardStatus =
  <S extends string>({ machine, initial, manual }: Options<S>): CollectionBeforeChangeHook =>
  ({ data, originalDoc, operation, req }) => {
    if (operation === 'create') {
      if (!isWorkflow(req)) data.status = initial
      return data
    }

    const from = originalDoc?.status as S | undefined
    const to = (data.status ?? from) as S | undefined
    if (!from || !to || from === to) return data

    if (!canTransition(machine, from, to)) {
      throw new APIError(`Status cannot change from "${from}" to "${to}".`, 400, null, true)
    }
    if (!isWorkflow(req) && !manual?.(from, to)) {
      throw new APIError(`Status "${to}" is set by the portal (approve / confirm payment), not by hand.`, 400, null, true)
    }
    return data
  }
