import type { Metadata } from 'next'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { requireActiveMember } from '@/server/guards'

import { logoutAction } from '../../logout/actions'

export const metadata: Metadata = { title: 'Home' }

/** Placeholder member home — the real dashboard (mockup 02) comes in Slice 3. */
export default async function HomePage() {
  const user = await requireActiveMember('/home')
  const firstName = user.fullName?.trim().split(/\s+/)[0]

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-6 px-5 pt-[max(2.5rem,env(safe-area-inset-top))] pb-10">
      <header className="flex flex-col gap-1">
        <p className="eyebrow">Home</p>
        <h1 className="text-2xl font-bold">Hi{firstName ? `, ${firstName}` : ''}</h1>
        <p className="text-[15px] text-muted-foreground">You&apos;re logged in as {user.email}.</p>
      </header>

      <Card>
        <CardContent className="text-[15px] text-muted-foreground">
          Your dashboard is coming soon — membership, points, courses and events will appear here.
        </CardContent>
      </Card>

      <form action={logoutAction}>
        <Button type="submit" variant="outline" size="xl" className="w-full">
          Log out
        </Button>
      </form>
    </main>
  )
}
