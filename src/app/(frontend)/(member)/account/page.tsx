import { ChevronRight, LogOut, Palette, Receipt, Star, UserRound, type LucideIcon } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'

import { IconTile, type IconTileTone } from '@/components/app/icon-tile'
import { PageHeader } from '@/components/app/page-header'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { displayName, initials } from '@/lib/display-name'
import { requireActiveMember } from '@/server/guards'

import { logoutAction } from '../../logout/actions'

export const metadata: Metadata = { title: 'My account' }

type Row = { label: string; icon: LucideIcon; tone: IconTileTone; href?: string }

// Mockup 03 menu. Rows without `href` are built in later slices.
const ROWS: Row[] = [
  { label: 'Profile', icon: UserRound, tone: 'neutral' },
  { label: 'Orders & invoices', icon: Receipt, tone: 'neutral' },
  { label: 'Loyalty points', icon: Star, tone: 'amber' },
  { label: 'Appearance', icon: Palette, tone: 'primary', href: '/account/appearance' },
]

const rowClass = 'flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left text-[15px]'

/** `/account` — menu part of mockup 03. Membership card + details arrive in Slice 3. */
export default async function AccountPage() {
  const user = await requireActiveMember('/account')

  return (
    <>
      <PageHeader user={user} title="My account" />

      <Card className="flex-row items-center gap-4 px-4">
        <span className="hero-gradient flex size-12 shrink-0 items-center justify-center rounded-xl text-base font-bold">
          {initials(user)}
        </span>
        <div className="min-w-0">
          <p className="truncate font-bold">{displayName(user)}</p>
          <p className="truncate text-sm text-muted-foreground">{user.email}</p>
        </div>
      </Card>

      <Card className="gap-0 py-1">
        <ul className="divide-y divide-border">
          {ROWS.map(({ label, icon, tone, href }) => (
            <li key={label}>
              {href ? (
                <Link href={href} className={`${rowClass} outline-none hover:bg-muted/60 focus-visible:bg-muted/60`}>
                  <IconTile icon={icon} tone={tone} size="sm" />
                  <span className="flex-1">{label}</span>
                  <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
                </Link>
              ) : (
                <div className={rowClass} aria-disabled="true">
                  <IconTile icon={icon} tone={tone} size="sm" />
                  <span className="flex-1 text-muted-foreground">{label}</span>
                  <Badge variant="neutral">Soon</Badge>
                </div>
              )}
            </li>
          ))}
          <li>
            <form action={logoutAction}>
              <button type="submit" className={`${rowClass} outline-none hover:bg-muted/60 focus-visible:bg-muted/60`}>
                <IconTile icon={LogOut} tone="rose" size="sm" />
                <span className="flex-1 text-danger-soft-foreground">Log out</span>
              </button>
            </form>
          </li>
        </ul>
      </Card>
    </>
  )
}
