import type { LucideIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

const TONES = {
  primary: 'bg-primary-soft text-primary-soft-foreground',
  green: 'bg-success-soft text-success-soft-foreground',
  amber: 'bg-warning-soft text-warning-soft-foreground',
  rose: 'bg-danger-soft text-danger-soft-foreground',
  neutral: 'bg-neutral-soft text-muted-foreground',
} as const

export type IconTileTone = keyof typeof TONES

/** Small rounded square with a tinted background and matching icon (references 08, 09). */
export function IconTile({
  icon: Icon,
  tone = 'primary',
  size = 'md',
  className,
}: {
  icon: LucideIcon
  tone?: IconTileTone
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-lg',
        size === 'sm' && 'size-9 [&_svg]:size-4',
        size === 'md' && 'size-11 [&_svg]:size-5',
        size === 'lg' && 'size-14 [&_svg]:size-6',
        TONES[tone],
        className,
      )}
      aria-hidden
    >
      <Icon strokeWidth={1.75} />
    </span>
  )
}
