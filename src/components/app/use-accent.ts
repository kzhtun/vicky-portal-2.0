'use client'

import { useCallback, useSyncExternalStore } from 'react'

import { ACCENT_STORAGE_KEY, type Accent, DEFAULT_ACCENT, resolveAccent } from '@/lib/accents'

const EVENT = 'vd-accent-change'

const subscribe = (onChange: () => void) => {
  window.addEventListener(EVENT, onChange)
  window.addEventListener('storage', onChange) // other tabs
  return () => {
    window.removeEventListener(EVENT, onChange)
    window.removeEventListener('storage', onChange)
  }
}

const read = (): Accent => resolveAccent(document.documentElement.dataset.accent)

/** Current accent + setter. The <head> init script sets it before paint; this keeps it in sync. */
export function useAccent() {
  const accent = useSyncExternalStore(subscribe, read, () => DEFAULT_ACCENT)

  const setAccent = useCallback((next: Accent) => {
    document.documentElement.dataset.accent = next
    try {
      localStorage.setItem(ACCENT_STORAGE_KEY, next)
    } catch {
      // private mode / storage blocked: accent still applies for this page view
    }
    window.dispatchEvent(new Event(EVENT))
  }, [])

  return { accent, setAccent }
}
