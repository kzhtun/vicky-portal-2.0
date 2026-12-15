/**
 * Creates (or resets) the sample users for local testing: `npm run seed`.
 * Safe to run many times — existing sample users are updated, not duplicated.
 * System script: uses the Local API without access checks (allowed for seed/cron only).
 */
import { getPayload } from 'payload'
import config from '@payload-config'

import type { User } from '@/payload-types'
import { approveApplication } from '@/server/services/applications'
import { confirmPayment } from '@/server/services/payments'

if (process.env.NODE_ENV === 'production') {
  throw new Error('Refusing to seed sample users in production.')
}

const password = process.env.SEED_PASSWORD
if (!password) {
  throw new Error('Set SEED_PASSWORD in .env before running the seed.')
}

const samples: Array<Pick<User, 'email' | 'fullName' | 'role' | 'company' | 'industry'>> = [
  { email: 'admin@sample.test', fullName: 'Sample Admin', role: 'admin', company: 'Sample Portal Team', industry: 'Sample' },
  { email: 'finance@sample.test', fullName: 'Sample Finance', role: 'finance', company: 'Sample Portal Team', industry: 'Sample' },
  { email: 'member@sample.test', fullName: 'Sample Member', role: 'member', company: 'Sample Company Pte Ltd', industry: 'Sample Industry' },
  { email: 'applicant@sample.test', fullName: 'Sample Applicant', role: 'member', company: 'Sample Startup Pte Ltd', industry: 'Sample Industry' },
]

const payload = await getPayload({ config })

for (const sample of samples) {
  const { docs } = await payload.find({
    collection: 'users',
    where: { email: { equals: sample.email } },
    limit: 1,
  })

  if (docs[0]) {
    await payload.update({ collection: 'users', id: docs[0].id, data: { ...sample, password } })
    payload.logger.info(`Updated ${sample.email} (${sample.role})`)
  } else {
    await payload.create({ collection: 'users', data: { ...sample, password } })
    payload.logger.info(`Created ${sample.email} (${sample.role})`)
  }
}

// Settings: brief defaults (from the field defaults) + sample invoice details.
// Only fills empty fields, so values changed in /admin are kept.
const settings = await payload.findGlobal({ slug: 'settings', depth: 0 })
await payload.updateGlobal({
  slug: 'settings',
  data: {
    fees: {
      ordinary: settings.fees?.ordinary ?? 36800,
      vip: settings.fees?.vip ?? 166800,
      company: settings.fees?.company ?? null, // price to confirm with Vicky (DECISIONS open item 6)
    },
    gstRate: settings.gstRate ?? 9,
    feesIncludeGst: settings.feesIncludeGst ?? true,
    payment: {
      qrImage: settings.payment?.qrImage ?? null,
      qrInstructions: settings.payment?.qrInstructions || 'Sample — PayNow to UEN 000000000X. Put your email as the reference.',
      cryptoEnabled: false,
    },
    invoice: {
      companyName: settings.invoice?.companyName || 'Sample Vicky Deng Pte Ltd',
      uen: settings.invoice?.uen || 'Sample 000000000X',
      gstRegNo: settings.invoice?.gstRegNo || 'Sample M00000000X',
      address: settings.invoice?.address || 'Sample address\nSingapore 000000',
      bankDetails: settings.invoice?.bankDetails || 'Sample Bank · Account 000-000000-0',
      paymentTermsDays: settings.invoice?.paymentTermsDays ?? 14,
      footerNote: settings.invoice?.footerNote || 'Sample invoice details — replace in Admin → Settings.',
    },
    storageLimitGb: settings.storageLimitGb ?? 10,
  },
})
payload.logger.info('Settings filled (sample invoice details where empty).')

// Membership flow samples, made through the real services (so they follow the same rules):
// - Sample Member: approved + paid → active Ordinary membership
// - Sample Applicant: a pending VIP application waiting in Admin → Applications
const byEmail = async (email: string) =>
  (await payload.find({ collection: 'users', where: { email: { equals: email } }, limit: 1, depth: 0 })).docs[0]
const [sampleAdmin, sampleFinance, sampleMember, sampleApplicant] = await Promise.all(
  ['admin@', 'finance@', 'member@', 'applicant@'].map((p) => byEmail(`${p}sample.test`)),
)

const hasApplication = async (user: User) =>
  (await payload.count({ collection: 'applications', where: { applicant: { equals: user.id } } })).totalDocs > 0

if (!(await hasApplication(sampleMember))) {
  const app = await payload.create({
    collection: 'applications',
    data: { applicant: sampleMember.id, tier: 'ordinary', referralSource: 'Sample referral', status: 'pending' },
  })
  const { invoice } = await approveApplication(payload, sampleAdmin, app.id)
  await confirmPayment(payload, sampleFinance, invoice.id, { method: 'qr', reference: 'Sample PayNow ref' })
  payload.logger.info(`Sample Member: membership active (invoice ${invoice.number})`)
}

if (!(await hasApplication(sampleApplicant))) {
  await payload.create({
    collection: 'applications',
    data: { applicant: sampleApplicant.id, tier: 'vip', referralSource: 'Sample event', message: 'Sample application message.', status: 'pending' },
  })
  payload.logger.info('Sample Applicant: pending VIP application')
}

payload.logger.info('Seed done.')
process.exit(0)
