import type { ReactNode } from 'react'

import type { User } from '@/payload-types'
import { displayName, initials } from '@/lib/display-name'

import { UserMenu } from './user-menu'

/** Top of every member page: small label, big title, optional subtitle, avatar menu on the right. */
export function PageHeader({
  user,
  title,
  eyebrow,
  subtitle,
}: {
  user: User
  title: ReactNode
  eyebrow?: string
  subtitle?: ReactNode
}) {
  return (
    <header className="flex items-start justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-1">
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h1 className="text-2xl font-bold">{title}</h1>
        {subtitle ? <p className="text-[15px] text-muted-foreground">{subtitle}</p> : null}
      </div>
      <UserMenu name={displayName(user)} email={user.email} initials={initials(user)} />
    </header>
  )
}
