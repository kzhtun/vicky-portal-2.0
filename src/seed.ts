/**
 * Creates (or resets) the sample users for local testing: `npm run seed`.
 * Safe to run many times — existing sample users are updated, not duplicated.
 * System script: uses the Local API without access checks (allowed for seed/cron only).
 */
import { getPayload } from 'payload'
import config from '@payload-config'

import type { User } from '@/payload-types'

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

payload.logger.info('Seed done.')
process.exit(0)
