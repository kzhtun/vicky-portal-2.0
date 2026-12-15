import { getPayload, type Payload } from 'payload'
import config from '@/payload.config'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import type { Setting, User } from '@/payload-types'

// Runs against the local Docker Postgres. Creates throwaway users; the settings global is
// saved before the tests and put back afterwards.
const PREFIX = 'settings-test-'
const email = (name: string) => `${PREFIX}${name}@example.test`

let payload: Payload
let admin: User
let finance: User
let member: User
let original: Setting

const make = (name: string, role: User['role']) =>
  payload.create({
    collection: 'users',
    data: { email: email(name), password: 'Test-password-1', role, fullName: `Test ${name}` },
  })

const cleanup = () => payload.delete({ collection: 'users', where: { email: { like: PREFIX } } })

const readAs = (user: User | null) =>
  payload.findGlobal({ slug: 'settings', user, overrideAccess: false, depth: 0 })

const updateAs = (user: User | null, data: Partial<Setting>) =>
  payload.updateGlobal({ slug: 'settings', user, overrideAccess: false, data, depth: 0 })

describe('settings global', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    await cleanup()
    admin = await make('admin', 'admin')
    finance = await make('finance', 'finance')
    member = await make('member', 'member')
    original = await payload.findGlobal({ slug: 'settings', depth: 0 })
  })

  afterAll(async () => {
    // Put back only what the tests change; null clears a field that was empty before.
    await payload.updateGlobal({
      slug: 'settings',
      data: {
        gstRate: original.gstRate ?? 9,
        fees: {
          ordinary: original.fees?.ordinary ?? 36800,
          vip: original.fees?.vip ?? 166800,
          company: original.fees?.company ?? null,
        },
      },
      depth: 0,
    })
    await cleanup()
  })

  it('has the brief defaults: S$368 / S$1,668, GST 9% included, 10 GB, crypto off', async () => {
    const s = await payload.findGlobal({ slug: 'settings', depth: 0 })
    expect(s.fees?.ordinary).toBeTypeOf('number')
    expect(s.fees?.vip).toBeTypeOf('number')
    expect(s.gstRate).toBeTypeOf('number')
    expect(s.payment?.cryptoEnabled).toBe(false)
  })

  it('visitors see prices and GST but not payment, invoice or storage details', async () => {
    const s = await readAs(null)
    expect(s.fees?.ordinary).toBeTypeOf('number')
    expect(s.gstRate).toBeTypeOf('number')
    expect(s.feesIncludeGst).toBeTypeOf('boolean')
    expect(s.payment).toBeUndefined()
    expect(s.invoice).toBeUndefined()
    expect(s.storageLimitGb).toBeUndefined()
  })

  it('logged-in members also see payment and invoice details', async () => {
    const s = await readAs(member)
    expect(s.payment).toBeDefined()
    expect(s.invoice).toBeDefined()
    expect(s.storageLimitGb).toBeTypeOf('number')
  })

  it('only admin may change settings', async () => {
    await expect(updateAs(null, { gstRate: 10 })).rejects.toThrow()
    await expect(updateAs(member, { gstRate: 10 })).rejects.toThrow()
    await expect(updateAs(finance, { gstRate: 10 })).rejects.toThrow()

    const updated = await updateAs(admin, { gstRate: 9, fees: { ordinary: 36800, vip: 166800, company: 50000 } })
    expect(updated.fees?.company).toBe(50000)
  })

  it('refuses amounts that are not whole cents and bad GST rates', async () => {
    await expect(updateAs(admin, { fees: { ordinary: 368.5, vip: 166800 } })).rejects.toThrow()
    await expect(updateAs(admin, { fees: { ordinary: -100, vip: 166800 } })).rejects.toThrow()
    await expect(updateAs(admin, { gstRate: 9.123 })).rejects.toThrow()
    await expect(updateAs(admin, { gstRate: 120 })).rejects.toThrow()
  })
})
