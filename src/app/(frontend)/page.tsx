import Link from 'next/link'

import { buttonVariants } from '@/components/ui/button'

/** Placeholder public landing page (real landing + tiers come in Slice 2). */
export default function LandingPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-8 px-6 py-12">
      <div className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-lg bg-primary text-base font-bold text-primary-foreground">
          VD
        </span>
        <div>
          <h1 className="text-2xl font-bold">Vicky Deng Portal</h1>
          <p className="text-sm text-muted-foreground">Members-only community</p>
        </div>
      </div>
      <p className="text-muted-foreground">
        Courses, events, business referrals and a members&apos; shop — in one place.
      </p>
      <div className="flex flex-col gap-3">
        <Link href="/login" className={buttonVariants({ size: 'xl' })}>
          Log in
        </Link>
        <p className="text-center text-sm text-muted-foreground">Membership applications open soon.</p>
      </div>
    </main>
  )
}
