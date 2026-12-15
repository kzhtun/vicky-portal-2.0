'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { cn } from '@/lib/utils'

import { isNavActive, MEMBER_NAV } from './member-nav'

/** Floating bottom tab bar for the member app (reference 01). Sits above the iPhone home indicator. */
export function BottomTabBar() {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5 rounded-2xl border border-card-border bg-card/90 p-1.5 shadow-card backdrop-blur-xl">
        {MEMBER_NAV.map(({ href, label, icon: Icon }) => {
          const active = isNavActive(pathname, href)
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex h-14 flex-col items-center justify-center gap-1 rounded-xl text-[11px] outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50',
                  active ? 'font-bold text-primary' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon className="size-[22px]" strokeWidth={active ? 2.1 : 1.75} aria-hidden />
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
