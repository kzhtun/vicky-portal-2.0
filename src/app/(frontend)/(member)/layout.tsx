import type { ReactNode } from 'react'

import { requireActiveMember } from '@/server/guards'

/**
 * Access gate for every `(member)` page. Runs on the server for each request:
 * not logged in → /login, staff → /admin. (Membership status checks arrive in Slice 2.)
 * Server Actions for members must call `requireActiveMember()` themselves too.
 */
export default async function MemberLayout({ children }: { children: ReactNode }) {
  await requireActiveMember()
  return <>{children}</>
}
