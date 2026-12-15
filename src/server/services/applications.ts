import type { Payload } from 'payload'

import { calculateGst } from '@/lib/gst'
import { nextInvoiceNumber, invoiceNumberPrefix } from '@/lib/invoice-number'
import { addDays } from '@/lib/membership-period'
import { isAdmin } from '@/lib/roles'
import { optionLabel, type Tier } from '@/lib/status'
import type { Application, Invoice, Membership, User } from '@/payload-types'

import { asUser, runWorkflow, WorkflowError } from './workflow'

const idOf = (ref: number | { id: number }) => (typeof ref === 'object' ? ref.id : ref)

/**
 * Admin approves an application, in one transaction:
 *   application → approved · membership created (status `approved` = awaiting payment, fee from settings)
 *   · invoice created (unpaid, subtotal / GST / total from settings, due after the payment terms).
 * A member who already has a membership (e.g. re-applying) gets it reset to the new tier and fee.
 */
export async function approveApplication(
  payload: Payload,
  by: User,
  applicationId: number,
  options: { note?: string; now?: Date } = {},
): Promise<{ application: Application; membership: Membership; invoice: Invoice }> {
  if (!isAdmin(by)) throw new WorkflowError('Only an admin can approve applications.')
  const now = options.now ?? new Date()

  return runWorkflow(payload, by, async (req) => {
    const opts = asUser(req)
    const app = await payload.findByID({ collection: 'applications', id: applicationId, depth: 0, ...opts })
    if (app.status !== 'pending') throw new WorkflowError(`This application is already ${app.status}.`)

    const settings = await payload.findGlobal({ slug: 'settings', depth: 0, ...opts })
    const tier = app.tier as Tier
    const fee = settings.fees?.[tier]
    if (fee == null) throw new WorkflowError(`The ${optionLabel(tier)} fee is not set yet (Admin → Settings).`)

    const memberId = idOf(app.applicant)

    const application = await payload.update({
      collection: 'applications',
      id: app.id,
      depth: 0,
      data: { status: 'approved', reviewedBy: by.id, reviewedAt: now.toISOString(), ...(options.note ? { reviewNote: options.note } : {}) },
      ...opts,
    })

    const existing = await payload.find({
      collection: 'memberships',
      where: { member: { equals: memberId } },
      limit: 1,
      depth: 0,
      ...opts,
    })
    const membershipData = { tier, fee, application: app.id }
    const membership = existing.docs[0]
      ? await payload.update({ collection: 'memberships', id: existing.docs[0].id, depth: 0, data: membershipData, ...opts })
      : await payload.create({
          collection: 'memberships',
          depth: 0,
          data: { ...membershipData, member: memberId, status: 'approved' },
          ...opts,
        })

    const invoice = await createInvoice(payload, req, {
      memberId,
      membershipId: membership.id,
      description: `${optionLabel(tier)} membership — 1 year`,
      amount: fee,
      inclusive: settings.feesIncludeGst ?? true,
      gstRate: settings.gstRate,
      termsDays: settings.invoice?.paymentTermsDays ?? 14,
      now,
    })

    return { application, membership, invoice }
  })
}

/** Admin rejects an application (no membership or invoice is created). */
export async function rejectApplication(payload: Payload, by: User, applicationId: number, note?: string): Promise<Application> {
  if (!isAdmin(by)) throw new WorkflowError('Only an admin can reject applications.')
  return runWorkflow(payload, by, async (req) => {
    const opts = asUser(req)
    const app = await payload.findByID({ collection: 'applications', id: applicationId, depth: 0, ...opts })
    if (app.status !== 'pending') throw new WorkflowError(`This application is already ${app.status}.`)
    return payload.update({
      collection: 'applications',
      id: app.id,
      depth: 0,
      data: { status: 'rejected', reviewedBy: by.id, reviewedAt: new Date().toISOString(), ...(note ? { reviewNote: note } : {}) },
      ...opts,
    })
  })
}

type NewInvoice = {
  memberId: number
  membershipId?: number
  description: string
  amount: number
  inclusive: boolean
  gstRate: number
  termsDays: number
  now: Date
}

/** Creates an unpaid invoice with the next number for the year. Call inside a workflow. */
async function createInvoice(payload: Payload, req: Parameters<typeof asUser>[0], input: NewInvoice): Promise<Invoice> {
  const opts = asUser(req)
  const year = input.now.getFullYear()
  const latest = await payload.find({
    collection: 'invoices',
    where: { number: { like: invoiceNumberPrefix(year) } },
    sort: '-number',
    limit: 1,
    depth: 0,
    ...opts,
  })
  const { subtotal, gst, total } = calculateGst(input.amount, input.gstRate, input.inclusive)

  return payload.create({
    collection: 'invoices',
    depth: 0,
    data: {
      number: nextInvoiceNumber(year, latest.docs[0]?.number),
      member: input.memberId,
      membership: input.membershipId,
      description: input.description,
      subtotal,
      gst,
      total,
      gstRate: input.gstRate,
      issueDate: input.now.toISOString(),
      dueDate: addDays(input.now, input.termsDays).toISOString(),
      status: 'unpaid',
    },
    ...opts,
  })
}
