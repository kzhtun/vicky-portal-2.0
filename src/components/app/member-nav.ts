import { BookOpen, House, Repeat2, ShoppingBag, UserRound, type LucideIcon } from 'lucide-react'

export type MemberNavItem = { href: string; label: string; icon: LucideIcon }

/** The member app's bottom tabs — the one place they are defined (order as in the mockups). */
export const MEMBER_NAV: readonly MemberNavItem[] = [
  { href: '/home', label: 'Home', icon: House },
  { href: '/courses', label: 'Courses', icon: BookOpen },
  { href: '/shop', label: 'Shop', icon: ShoppingBag },
  { href: '/referrals', label: 'Referrals', icon: Repeat2 },
  { href: '/account', label: 'Account', icon: UserRound },
]

/** True when `pathname` is the tab's page or one of its sub-pages (`/account/appearance` → Account). */
export const isNavActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`)
