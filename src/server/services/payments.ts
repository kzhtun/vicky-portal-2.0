import type { Payload } from 'payload'

import { nextMembershipPeriod } from '@/lib/membership-period'
import { isFinance } from '@/lib/roles'
import type { PaymentMethod } from '@/lib/status'
import type { Invoice, Membership, User } from '@/payload-types'

import { asUser, runWorkflow, WorkflowError } from './workflow'

const toDate = (value?: string | null) => (value ? new Date(value) : null)

/**
 * Finance confirms that the money for an invoice has arrived, in one transaction:
 *   invoice → paid (paidAt, confirmedBy, method, reference)
 *   · linked membership → active, start / expiry set (renewals extend from the current expiry).
 * A payment counts only when this runs (brief §8).
 */
export async function confirmPayment(
  payload: Payload,
  by: User,
  invoiceId: number,
  input: { method: PaymentMethod; reference?: string; now?: Date },
): Promise<{ invoice: Invoice; membership: Membership | null }> {
  if (!isFinance(by)) throw new WorkflowError('Only Finance can confirm payments.')
  const now = input.now ?? new Date()

  return runWorkflow(payload, by, async (req) => {
    const opts = asUser(req)
    const current = await payload.findByID({ collection: 'invoices', id: invoiceId, depth: 0, ...opts })
    if (current.status !== 'unpaid') throw new WorkflowError(`Invoice ${current.number} is already ${current.status}.`)

    const invoice = await payload.update({
      collection: 'invoices',
      id: current.id,
      depth: 0,
      data: {
        status: 'paid',
        paidAt: now.toISOString(),
        confirmedBy: by.id,
        paymentMethod: input.method,
        ...(input.reference ? { paymentReference: input.reference } : {}),
      },
      ...opts,
    })

    let membership: Membership | null = null
    if (current.membership) {
      const id = typeof current.membership === 'object' ? current.membership.id : current.membership
      const m = await payload.findByID({ collection: 'memberships', id, depth: 0, ...opts })
      if (m.status === 'suspended') throw new WorkflowError('This membership is suspended — reactivate it before confirming payment.')
      const period = nextMembershipPeriod(now, {
        startDate: toDate(m.startDate),
        expiryDate: m.status === 'active' ? toDate(m.expiryDate) : null,
      })
      membership = await payload.update({
        collection: 'memberships',
        id: m.id,
        depth: 0,
        data: {
          status: 'active',
          startDate: period.startDate.toISOString(),
          expiryDate: period.expiryDate.toISOString(),
          paymentMethod: input.method,
        },
        ...opts,
      })
    }

    return { invoice, membership }
  })
}
