'use client'

import { CheckIcon, MonitorIcon, MoonIcon, SunIcon } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useSyncExternalStore } from 'react'

import { ACCENTS } from '@/lib/accents'
import { cn } from '@/lib/utils'

import { useAccent } from './use-accent'

const THEMES = [
  { id: 'light', label: 'Light', Icon: SunIcon },
  { id: 'dark', label: 'Dark', Icon: MoonIcon },
  { id: 'system', label: 'System', Icon: MonitorIcon },
] as const

// next-themes only knows the theme in the browser; avoid a server/client mismatch.
const useMounted = () =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )

/** Theme + accent picker. Used on Account → Appearance (and the /design preview page). */
export function AppearanceSettings() {
  const { theme, setTheme } = useTheme()
  const { accent, setAccent } = useAccent()
  const mounted = useMounted()

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3">
        <h3 className="text-sm text-muted-foreground">Theme</h3>
        <div role="radiogroup" aria-label="Theme" className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1">
          {THEMES.map(({ id, label, Icon }) => {
            const active = mounted && theme === id
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setTheme(id)}
                className={cn(
                  'flex h-9 items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors',
                  active ? 'bg-card text-foreground ring-1 ring-border' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon className="size-4" aria-hidden />
                {label}
              </button>
            )
          })}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h3 className="text-sm text-muted-foreground">Accent colour</h3>
        <div role="radiogroup" aria-label="Accent colour" className="grid grid-cols-4 gap-3">
          {ACCENTS.map(({ id, label, swatch }) => {
            const active = mounted && accent === id
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setAccent(id)}
                className="flex flex-col items-center gap-2 text-xs font-medium"
              >
                <span
                  className={cn(
                    'flex size-9 items-center justify-center rounded-full ring-offset-2 ring-offset-background transition',
                    active && 'ring-2 ring-foreground',
                  )}
                  style={{ backgroundColor: swatch }}
                >
                  {active && <CheckIcon className="size-4 text-white" aria-hidden />}
                </span>
                {label}
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
