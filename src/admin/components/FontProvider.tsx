'use client'

import { Inter } from 'next/font/google'
import type { ReactNode } from 'react'

// Same font as the member app. next/font downloads it at build time and serves it from our own
// domain, so the browser never calls Google.
const inter = Inter({ subsets: ['latin'], display: 'swap' })

/** Makes Inter the Payload admin font (custom.scss reads --vd-font-inter). */
export function FontProvider({ children }: { children: ReactNode }) {
  return (
    <>
      <style>{`:root { --vd-font-inter: ${inter.style.fontFamily}; }`}</style>
      {children}
    </>
  )
}
