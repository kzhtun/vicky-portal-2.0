import { ShoppingBag } from 'lucide-react'
import type { Metadata } from 'next'

import { ComingSoon } from '@/components/app/coming-soon'
import { PageHeader } from '@/components/app/page-header'
import { requireActiveMember } from '@/server/guards'

export const metadata: Metadata = { title: 'Shop' }

/** Placeholder tab — built in Slice 6. */
export default async function Page() {
  const user = await requireActiveMember('/shop')

  return (
    <>
      <PageHeader user={user} title="Shop" />
      <ComingSoon icon={ShoppingBag} title="Coming soon" text="Members' shop with QR or invoice payment." />
    </>
  )
}
