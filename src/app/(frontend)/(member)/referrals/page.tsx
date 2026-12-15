import { Repeat2 } from 'lucide-react'
import type { Metadata } from 'next'

import { ComingSoon } from '@/components/app/coming-soon'
import { PageHeader } from '@/components/app/page-header'
import { requireActiveMember } from '@/server/guards'

export const metadata: Metadata = { title: 'Referrals' }

/** Placeholder tab — built in Slice 5. */
export default async function Page() {
  const user = await requireActiveMember('/referrals')

  return (
    <>
      <PageHeader user={user} title="Referrals" />
      <ComingSoon icon={Repeat2} title="Coming soon" text="Give business referrals and track what you gave and received." />
    </>
  )
}
