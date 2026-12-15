import type { LucideIcon } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'

import { IconTile } from './icon-tile'

/** Placeholder body for member tabs that are built in a later slice. */
export function ComingSoon({ icon, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-3 py-6 text-center">
        <IconTile icon={icon} size="lg" />
        <h2 className="text-base font-bold">{title}</h2>
        <p className="max-w-xs text-[15px] text-muted-foreground">{text}</p>
      </CardContent>
    </Card>
  )
}
