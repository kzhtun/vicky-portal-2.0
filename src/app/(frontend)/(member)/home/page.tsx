import { LayoutDashboard } from 'lucide-react'
import type { Metadata } from 'next'

import { ComingSoon } from '@/components/app/coming-soon'
import { PageHeader } from '@/components/app/page-header'
import { firstName } from '@/lib/display-name'
import { requireActiveMember } from '@/server/guards'

export const metadata: Metadata = { title: 'Home' }

/** Placeholder member home — the real dashboard (mockup 02) comes in Slice 3. */
export default async function HomePage() {
  const user = await requireActiveMember('/home')

  return (
    <>
      <PageHeader user={user} eyebrow="Welcome back" title={`Hi, ${firstName(user)}`} />
      <ComingSoon
        icon={LayoutDashboard}
        title="Your dashboard is on its way"
        text="Membership, points, upcoming courses and events will appear here."
      />
    </>
  )
}
