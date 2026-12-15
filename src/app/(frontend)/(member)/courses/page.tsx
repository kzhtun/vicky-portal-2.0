import { BookOpen } from 'lucide-react'
import type { Metadata } from 'next'

import { ComingSoon } from '@/components/app/coming-soon'
import { PageHeader } from '@/components/app/page-header'
import { requireActiveMember } from '@/server/guards'

export const metadata: Metadata = { title: 'Courses' }

/** Placeholder tab — built in Slice 4. */
export default async function Page() {
  const user = await requireActiveMember('/courses')

  return (
    <>
      <PageHeader user={user} title="Courses" />
      <ComingSoon icon={BookOpen} title="Coming soon" text="Browse courses and events, and keep your own list." />
    </>
  )
}
