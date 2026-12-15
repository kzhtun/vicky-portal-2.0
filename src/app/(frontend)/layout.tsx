import type { Metadata, Viewport } from 'next'
import { Lato } from 'next/font/google'
import type { ReactNode } from 'react'

import { ThemeProvider } from '@/components/app/theme-provider'
import { Toaster } from '@/components/ui/sonner'
import { accentInitScript } from '@/lib/accents'

import './globals.css'

// Self-hosted at build time by next/font (no browser requests to Google).
// Lato has 300 / 400 / 700 (no 500/600): font-medium renders as 400, font-semibold as 700.
const lato = Lato({ subsets: ['latin'], weight: ['300', '400', '700'], variable: '--font-lato', display: 'swap' })

export const metadata: Metadata = {
  title: { default: 'Vicky Deng Portal', template: '%s · Vicky Deng Portal' },
  description: 'Members-only portal: courses, events, referrals, shop and membership.',
  appleWebApp: { capable: true, title: 'Vicky Deng', statusBarStyle: 'default' },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f5f6fa' },
    { media: '(prefers-color-scheme: dark)', color: '#0f1016' },
  ],
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // suppressHydrationWarning: next-themes and the accent script set class/data-accent before React loads
    <html lang="en-SG" className={lato.variable} data-accent="indigo" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: accentInitScript }} />
      </head>
      <body className="min-h-dvh">
        <ThemeProvider>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
