import type { ReactNode } from 'react'

import { BottomTabBar } from '@/components/app/bottom-tab-bar'
import { requireActiveMember } from '@/server/guards'

/**
 * Member app shell + access gate for every `(member)` page:
 * not logged in → /login, staff → /admin. (Membership status checks arrive in Slice 2/3.)
 *
 * Next.js does not re-run a shared layout on client-side navigation between its pages,
 * so EVERY member page (and member Server Action) must also call `requireActiveMember()` itself.
 */
export default async function MemberLayout({ children }: { children: ReactNode }) {
  await requireActiveMember()
  return (
    <>
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-6 px-5 pt-[max(2.5rem,env(safe-area-inset-top))] pb-32">
        {children}
      </main>
      <BottomTabBar />
    </>
  )
}
