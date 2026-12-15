import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { homePathFor, isSafeNextPath } from '@/lib/auth-redirect'
import { getCurrentUser } from '@/server/guards'

import { LoginForm } from './login-form'

export const metadata: Metadata = { title: 'Log in' }

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  // Already logged in → straight to the right home.
  const user = await getCurrentUser()
  if (user) redirect(homePathFor(user))

  const { next } = await searchParams
  const safeNext = isSafeNextPath(next) ? next : undefined

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-6 pt-[max(3.5rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))] sm:justify-center sm:pt-12">
      <div className="flex flex-col gap-8 sm:rounded-2xl sm:bg-card sm:p-8 sm:shadow-card">
        <header className="flex flex-col gap-5">
          <Link href="/" aria-label="Vicky Deng Portal home" className="hero-gradient flex size-12 items-center justify-center rounded-xl text-base font-bold">
            VD
          </Link>
          <div className="flex flex-col gap-1.5">
            <p className="eyebrow">Members only</p>
            <h1 className="text-2xl font-bold">Welcome back</h1>
            <p className="text-[15px] text-muted-foreground">Log in to your Vicky Deng Portal account.</p>
          </div>
        </header>

        <LoginForm next={safeNext} />

        <p className="text-center text-sm text-muted-foreground">
          Forgot your password? Contact the Vicky Deng team.
        </p>
      </div>

      <p className="mt-auto pt-10 text-center text-sm text-muted-foreground sm:mt-6">
        Not a member yet? <span className="text-foreground">Applications open soon.</span>
      </p>
    </main>
  )
}
