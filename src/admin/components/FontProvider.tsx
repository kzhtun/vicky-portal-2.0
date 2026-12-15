'use client'

import { Lato } from 'next/font/google'
import type { ReactNode } from 'react'

// Same font as the member app. next/font downloads it at build time and serves it from our own
// domain, so the browser never calls Google.
const lato = Lato({ subsets: ['latin'], weight: ['300', '400', '700'], display: 'swap' })

/** Makes Lato the Payload admin font (custom.scss reads --vd-font). */
export function FontProvider({ children }: { children: ReactNode }) {
  return (
    <>
      <style>{`:root { --vd-font: ${lato.style.fontFamily}; }`}</style>
      {children}
    </>
  )
}
