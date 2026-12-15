import { getPayload, type Payload, type PayloadRequest } from 'payload'
import config from '@/payload.config'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import type { User } from '@/payload-types'

// Runs against the local Docker Postgres. Creates throwaway users and removes them afterwards.
const PREFIX = 'access-test-'
const email = (name: string) => `${PREFIX}${name}@example.test`

let payload: Payload
let admin: User
let finance: User
let member: User
let otherMember: User

const make = (name: string, role: User['role']) =>
  payload.create({
    collection: 'users',
    data: { email: email(name), password: 'Test-password-1', role, fullName: `Test ${name}` },
  })

const cleanup = () =>
  payload.delete({ collection: 'users', where: { email: { like: PREFIX } } })

describe('users access rules', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    await cleanup()
    admin = await make('admin', 'admin')
    finance = await make('finance', 'finance')
    member = await make('member', 'member')
    otherMember = await make('member2', 'member')
  })

  afterAll(async () => {
    await cleanup()
  })

  it('only admin and finance may open /admin', async () => {
    const canOpenAdmin = payload.collections.users.config.access.admin!
    const req = (user: User | null) => ({ req: { user } as unknown as PayloadRequest })
    expect(await canOpenAdmin(req(admin))).toBe(true)
    expect(await canOpenAdmin(req(finance))).toBe(true)
    expect(await canOpenAdmin(req(member))).toBe(false)
    expect(await canOpenAdmin(req(null))).toBe(false)
  })

  it('a member reads only their own account', async () => {
    const { docs } = await payload.find({
      collection: 'users',
      user: member,
      overrideAccess: false,
      where: { email: { like: PREFIX } },
    })
    expect(docs.map((d) => d.id)).toEqual([member.id])
  })

  it('staff read every account', async () => {
    for (const user of [admin, finance]) {
      const { totalDocs } = await payload.find({
        collection: 'users',
        user,
        overrideAccess: false,
        where: { email: { like: PREFIX } },
      })
      expect(totalDocs).toBe(4)
    }
  })

  it('a member cannot change their own role', async () => {
    const updated = await payload.update({
      collection: 'users',
      id: member.id,
      data: { role: 'admin', phone: '+65 8000 0000' },
      user: member,
      overrideAccess: false,
    })
    expect(updated.role).toBe('member')
    expect(updated.phone).toBe('+65 8000 0000')
  })

  it("a member cannot edit someone else's account", async () => {
    await expect(
      payload.update({
        collection: 'users',
        id: otherMember.id,
        data: { phone: 'hacked' },
        user: member,
        overrideAccess: false,
      }),
    ).rejects.toThrow()
  })

  it('finance cannot change roles; admin can', async () => {
    const byFinance = await payload.update({
      collection: 'users',
      id: otherMember.id,
      data: { role: 'admin' },
      user: finance,
      overrideAccess: false,
    }).catch(() => null)
    expect(byFinance?.role ?? 'member').toBe('member')

    const byAdmin = await payload.update({
      collection: 'users',
      id: otherMember.id,
      data: { role: 'finance' },
      user: admin,
      overrideAccess: false,
    })
    expect(byAdmin.role).toBe('finance')
  })

  it('members and finance cannot create or delete accounts', async () => {
    for (const user of [member, finance]) {
      await expect(
        payload.create({
          collection: 'users',
          data: { email: email(`new-${user.role}`), password: 'Test-password-1', role: 'member' },
          user,
          overrideAccess: false,
        }),
      ).rejects.toThrow()
      await expect(
        payload.delete({ collection: 'users', id: otherMember.id, user, overrideAccess: false }),
      ).rejects.toThrow()
    }
  })

  it('new accounts default to member', async () => {
    const created = await payload.create({
      collection: 'users',
      // role left out on purpose: the database default must apply
      data: { email: email('default'), password: 'Test-password-1' } as Omit<User, 'role'> as User,
      user: admin,
      overrideAccess: false,
    })
    expect(created.role).toBe('member')
  })
})
