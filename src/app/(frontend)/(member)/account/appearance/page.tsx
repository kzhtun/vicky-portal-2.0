import { ChevronLeft } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'

import { AppearanceSettings } from '@/components/app/appearance-settings'
import { PageHeader } from '@/components/app/page-header'
import { Card, CardContent } from '@/components/ui/card'
import { requireActiveMember } from '@/server/guards'

export const metadata: Metadata = { title: 'Appearance' }

/** Account → Appearance: light / dark / system + accent colour (saved in this browser). */
export default async function AppearancePage() {
  const user = await requireActiveMember('/account/appearance')

  return (
    <>
      <Link
        href="/account"
        className="-mb-3 flex w-fit items-center gap-1 text-sm text-primary-soft-foreground outline-none hover:underline focus-visible:underline"
      >
        <ChevronLeft className="size-4" aria-hidden /> My account
      </Link>
      <PageHeader user={user} title="Appearance" subtitle="Saved on this device." />
      <Card>
        <CardContent>
          <AppearanceSettings />
        </CardContent>
      </Card>
    </>
  )
}
