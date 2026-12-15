import { getPayload, type Payload } from 'payload'
import config from '@/payload.config'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import type { Application, User } from '@/payload-types'
import { approveApplication, rejectApplication } from '@/server/services/applications'
import { confirmPayment } from '@/server/services/payments'

// Apply → approve → pay → active, against the local Docker Postgres.
// Uses throwaway users; settings are read as they are (fees 368 / 1668, GST 9% included by default).
const PREFIX = 'flow-test-'
const email = (name: string) => `${PREFIX}${name}@example.test`

let payload: Payload
let admin: User
let finance: User
let applicant: User
let other: User
let settings: { ordinary: number; gstRate: number; inclusive: boolean }

const make = (name: string, role: User['role']) =>
  payload.create({
    collection: 'users',
    data: { email: email(name), password: 'Test-password-1', role, fullName: `Flow ${name}` },
  })

const testUserIds = async () =>
  (await payload.find({ collection: 'users', where: { email: { like: PREFIX } }, limit: 100, depth: 0 })).docs.map((u) => u.id)

const cleanup = async () => {
  const ids = await testUserIds()
  if (ids.length === 0) return
  // Invoices can't be deleted through access rules — test cleanup bypasses them (system script).
  await payload.db.deleteMany({ collection: 'invoices', where: { member: { in: ids } } })
  await payload.delete({ collection: 'memberships', where: { member: { in: ids } } })
  await payload.delete({ collection: 'applications', where: { applicant: { in: ids } } })
  await payload.delete({ collection: 'users', where: { id: { in: ids } } })
}

const apply = (tier: Application['tier'] = 'ordinary') =>
  payload.create({ collection: 'applications', data: { applicant: applicant.id, tier, referralSource: 'Test', status: 'pending' } })

describe('membership flow: apply → approve → pay → active', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    await cleanup()
    admin = await make('admin', 'admin')
    finance = await make('finance', 'finance')
    applicant = await make('applicant', 'member')
    other = await make('other', 'member')
    const s = await payload.findGlobal({ slug: 'settings', depth: 0 })
    settings = { ordinary: s.fees!.ordinary, gstRate: s.gstRate, inclusive: s.feesIncludeGst ?? true }
  })

  afterAll(cleanup)

  beforeEach(async () => {
    const ids = [applicant.id]
    await payload.db.deleteMany({ collection: 'invoices', where: { member: { in: ids } } })
    await payload.delete({ collection: 'memberships', where: { member: { in: ids } } })
    await payload.delete({ collection: 'applications', where: { applicant: { in: ids } } })
  })

  it('runs the whole flow', async () => {
    const app = await apply()
    expect(app.status).toBe('pending')

    const now = new Date('2026-12-15T04:00:00Z')
    const { application, membership, invoice } = await approveApplication(payload, admin, app.id, { now })

    expect(application.status).toBe('approved')
    expect(application.reviewedBy).toBe(admin.id)
    expect(membership).toMatchObject({ status: 'approved', tier: 'ordinary', fee: settings.ordinary })
    expect(invoice.status).toBe('unpaid')
    expect(invoice.number).toMatch(/^VD-2026-\d{4,}$/)
    expect(invoice.subtotal + invoice.gst).toBe(invoice.total)
    expect(invoice.gstRate).toBe(settings.gstRate)
    if (settings.inclusive) expect(invoice.total).toBe(settings.ordinary)
    expect(invoice.dueDate > invoice.issueDate).toBe(true)

    const paidAt = new Date('2026-12-20T04:00:00Z')
    const paid = await confirmPayment(payload, finance, invoice.id, { method: 'qr', reference: 'PAYNOW-123', now: paidAt })

    expect(paid.invoice).toMatchObject({ status: 'paid', paymentMethod: 'qr', paymentReference: 'PAYNOW-123', confirmedBy: finance.id })
    expect(paid.membership).toMatchObject({ status: 'active', paymentMethod: 'qr' })
    expect(paid.membership!.startDate).toBe(paidAt.toISOString())
    expect(paid.membership!.expiryDate).toBe('2027-12-20T04:00:00.000Z')
  })

  it('only admin approves; only finance confirms payment', async () => {
    const app = await apply()
    await expect(approveApplication(payload, finance, app.id)).rejects.toThrow(/Only an admin/)
    await expect(approveApplication(payload, applicant, app.id)).rejects.toThrow(/Only an admin/)

    const { invoice } = await approveApplication(payload, admin, app.id)
    await expect(confirmPayment(payload, admin, invoice.id, { method: 'qr' })).rejects.toThrow(/Only Finance/)
    await expect(confirmPayment(payload, applicant, invoice.id, { method: 'qr' })).rejects.toThrow(/Only Finance/)
  })

  it('cannot approve twice or pay twice', async () => {
    const app = await apply()
    const { invoice } = await approveApplication(payload, admin, app.id)
    await expect(approveApplication(payload, admin, app.id)).rejects.toThrow(/already approved/)
    await expect(rejectApplication(payload, admin, app.id)).rejects.toThrow(/already approved/)

    await confirmPayment(payload, finance, invoice.id, { method: 'invoice' })
    await expect(confirmPayment(payload, finance, invoice.id, { method: 'invoice' })).rejects.toThrow(/already paid/)
  })

  it('reject creates no membership or invoice', async () => {
    const app = await apply()
    const rejected = await rejectApplication(payload, admin, app.id, 'Not a fit')
    expect(rejected.status).toBe('rejected')
    const { totalDocs: memberships } = await payload.count({ collection: 'memberships', where: { member: { equals: applicant.id } } })
    const { totalDocs: invoices } = await payload.count({ collection: 'invoices', where: { member: { equals: applicant.id } } })
    expect(memberships).toBe(0)
    expect(invoices).toBe(0)
  })

  it('refuses a tier whose fee is not set', async () => {
    const s = await payload.findGlobal({ slug: 'settings', depth: 0 })
    if (s.fees?.company != null) return // only meaningful while the Company fee is unset
    const app = await apply('company')
    await expect(approveApplication(payload, admin, app.id)).rejects.toThrow(/fee is not set/)
  })

  it('rolls everything back when a late step fails (one transaction)', async () => {
    const app = await apply()
    // Put an impossible GST rate straight into the DB (skipping validation), so the invoice step
    // fails AFTER the application was approved and the membership was created.
    await payload.db.updateGlobal({ slug: 'settings', data: { gstRate: 150 } })
    try {
      await expect(approveApplication(payload, admin, app.id)).rejects.toThrow(/GST rate/)
    } finally {
      await payload.db.updateGlobal({ slug: 'settings', data: { gstRate: settings.gstRate } })
    }
    const after = await payload.findByID({ collection: 'applications', id: app.id, depth: 0 })
    expect(after.status).toBe('pending')
    const { totalDocs } = await payload.count({ collection: 'memberships', where: { member: { equals: applicant.id } } })
    expect(totalDocs).toBe(0)
  })

  it('statuses and amounts cannot be changed by hand', async () => {
    const app = await apply()
    // Admin editing an application's status directly: the field is service-only, so it stays pending.
    await payload.update({ collection: 'applications', id: app.id, data: { status: 'approved' }, user: admin, overrideAccess: false })
    expect((await payload.findByID({ collection: 'applications', id: app.id, depth: 0 })).status).toBe('pending')

    const { invoice, membership } = await approveApplication(payload, admin, app.id)

    // Finance editing the invoice by hand: status and total are ignored, reference is kept.
    const edited = await payload.update({
      collection: 'invoices',
      id: invoice.id,
      data: { status: 'paid', total: 1, paymentReference: 'REF-1' },
      user: finance,
      overrideAccess: false,
      depth: 0,
    })
    expect(edited).toMatchObject({ status: 'unpaid', total: invoice.total, paymentReference: 'REF-1' })

    // Admin cannot activate a membership by hand (needs a confirmed payment)…
    await expect(
      payload.update({ collection: 'memberships', id: membership.id, data: { status: 'active' }, user: admin, overrideAccess: false }),
    ).rejects.toThrow(/set by the portal/)
    // …but may suspend it.
    const suspended = await payload.update({
      collection: 'memberships',
      id: membership.id,
      data: { status: 'suspended' },
      user: admin,
      overrideAccess: false,
      depth: 0,
    })
    expect(suspended.status).toBe('suspended')
    // Finance cannot edit memberships by hand at all.
    await expect(
      payload.update({ collection: 'memberships', id: membership.id, data: { tier: 'vip' }, user: finance, overrideAccess: false }),
    ).rejects.toThrow()
    // Nobody deletes invoices.
    await expect(payload.delete({ collection: 'invoices', id: invoice.id, user: admin, overrideAccess: false })).rejects.toThrow()
  })

  it('members see only their own application, membership and invoices', async () => {
    const app = await apply()
    await approveApplication(payload, admin, app.id)

    for (const collection of ['applications', 'memberships', 'invoices'] as const) {
      const own = await payload.find({ collection, user: applicant, overrideAccess: false, depth: 0 })
      const others = await payload.find({ collection, user: other, overrideAccess: false, depth: 0 })
      expect(own.totalDocs, collection).toBe(1)
      expect(others.totalDocs, collection).toBe(0)
    }
    // Staff notes stay hidden from the applicant.
    const ownApp = await payload.findByID({ collection: 'applications', id: app.id, user: applicant, overrideAccess: false })
    expect(ownApp.reviewNote).toBeUndefined()
    // Members cannot create invoices or memberships.
    await expect(
      payload.create({
        collection: 'memberships',
        data: { member: applicant.id, tier: 'vip', fee: 0, status: 'active' },
        user: applicant,
        overrideAccess: false,
      }),
    ).rejects.toThrow()
  })

  it('renewing early adds a year on top of the current expiry', async () => {
    const app = await apply()
    const { invoice, membership } = await approveApplication(payload, admin, app.id)
    await confirmPayment(payload, finance, invoice.id, { method: 'qr', now: new Date('2026-12-20T04:00:00Z') })

    // A second invoice for the same membership (renewal invoices get their own service in Slice 3).
    const again = await payload.create({
      collection: 'invoices',
      data: {
        number: `VD-TEST-${Date.now()}`,
        member: applicant.id,
        membership: membership.id,
        description: 'Renewal',
        subtotal: 1,
        gst: 0,
        total: 1,
        gstRate: 0,
        issueDate: new Date().toISOString(),
        dueDate: new Date().toISOString(),
        status: 'unpaid',
      },
      context: { workflow: true },
    })
    const renewed = await confirmPayment(payload, finance, again.id, { method: 'invoice', now: new Date('2027-11-01T00:00:00Z') })
    expect(renewed.membership!.expiryDate).toBe('2028-12-20T04:00:00.000Z')
  })
})
