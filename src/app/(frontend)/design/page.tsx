import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import {
  ArrowLeftRightIcon,
  ArrowRightIcon,
  BellIcon,
  BookOpenIcon,
  CalendarIcon,
  CheckIcon,
  ChevronRightIcon,
  GiftIcon,
  ShoppingBagIcon,
  UserIcon,
} from 'lucide-react'

import { AppearanceSettings } from '@/components/app/appearance-settings'
import { IconTile } from '@/components/app/icon-tile'
import { ProgressRing } from '@/components/app/progress-ring'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

export const metadata: Metadata = { title: 'Design preview' }

/**
 * Dev-only preview of the member-app look (docs/DESIGN.md + docs/design/references) in light/dark
 * and every accent. Sample content only. Returns 404 in production.
 */
export default function DesignPreviewPage() {
  if (process.env.NODE_ENV === 'production') notFound()

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-5 px-5 py-8">
      {/* Header: greeting + bell + avatar (references: gym home, insurance home) */}
      <header className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Good evening</p>
          <h1 className="text-2xl font-bold">Sample Member</h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex size-10 items-center justify-center rounded-full bg-card shadow-card">
            <BellIcon className="size-5" aria-hidden />
          </span>
          <span className="flex size-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">SM</span>
        </div>
      </header>

      {/* Membership card (reference: insurance card) */}
      <section className="hero-gradient rounded-xl p-5 shadow-card">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-lg font-bold tracking-wide">VIP MEMBER</p>
            <span className="mt-2 inline-flex rounded-md bg-black/15 px-2 py-0.5 text-sm"># VD-SAMPLE-001</span>
          </div>
          <ProgressRing value={92} size={60} stroke={5} label="92%" className="text-primary-foreground" />
        </div>
        <div className="mt-8 flex gap-8">
          <div>
            <p className="text-xs opacity-80">Member</p>
            <p className="font-bold">Sample Member</p>
          </div>
          <div>
            <p className="text-xs opacity-80">Expires</p>
            <p className="font-bold">11 Jan 2027</p>
          </div>
        </div>
      </section>

      {/* Progress row (reference: "Annual deductible") */}
      <Card className="gap-3 px-4 py-4">
        <div className="flex items-center justify-between">
          <p className="font-bold">
            Renewal <span className="text-primary">in 28 days</span>
          </p>
          <ChevronRightIcon className="size-5 text-muted-foreground" aria-hidden />
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-primary-soft">
          <div className="h-full w-[92%] rounded-full bg-primary/60" />
        </div>
        <p className="text-sm text-muted-foreground">Pay by QR or request an invoice</p>
      </Card>

      {/* Stats: eyebrow + thin big number (reference: gym "WEEKLY GOAL 2 / 3") */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="gap-1 px-4 py-4">
          <p className="eyebrow">Loyalty points</p>
          <p className="display-number text-4xl">1,240</p>
          <p className="text-sm text-muted-foreground">Sample balance</p>
        </Card>
        <Card className="gap-1 px-4 py-4">
          <p className="eyebrow">Business given</p>
          <p className="display-number text-4xl">
            12k<span className="text-lg text-muted-foreground"> S$</span>
          </p>
          <p className="text-sm text-muted-foreground">Closed won · sample</p>
        </Card>
      </div>

      {/* Quick actions (reference: insurance tiles) */}
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">Quick actions</h2>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Refer', Icon: ArrowLeftRightIcon },
            { label: 'Shop', Icon: ShoppingBagIcon },
            { label: 'My card', Icon: UserIcon },
          ].map(({ label, Icon }) => (
            <Card key={label} className="items-center gap-2 py-4">
              <IconTile icon={Icon} tone="primary" />
              <span className="text-sm">{label}</span>
            </Card>
          ))}
        </div>
      </section>

      {/* Pill chips (references 06, 07) */}
      <div className="flex gap-2">
        {['All', 'Included', 'VIP', 'Paid'].map((chip, i) => (
          <span
            key={chip}
            className={
              i === 0
                ? 'rounded-full bg-primary px-4 py-1.5 text-sm font-bold text-primary-foreground'
                : 'rounded-full bg-card px-4 py-1.5 text-sm text-muted-foreground shadow-card'
            }
          >
            {chip}
          </span>
        ))}
      </div>

      {/* List rows: icon tile + title + ring/status (references 08, 09) */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">My courses</h2>
          <span className="flex items-center gap-0.5 text-sm font-bold text-primary">
            View all <ChevronRightIcon className="size-4" aria-hidden />
          </span>
        </div>
        {[
          { title: 'Sample Course A', sub: 'Included', tone: 'green' as const, Icon: BookOpenIcon, done: true, pct: 100, ring: 'text-success' },
          { title: 'Sample Course B', sub: 'VIP only', tone: 'primary' as const, Icon: GiftIcon, pct: 60, ring: 'text-primary' },
          { title: 'Sample Event C', sub: 'Registered', tone: 'amber' as const, Icon: CalendarIcon, pct: 40, ring: 'text-warning-soft-foreground' },
        ].map((row) => (
          <Card key={row.title} className="flex-row items-center gap-4 px-4 py-3">
            <IconTile icon={row.Icon} tone={row.tone} size="lg" />
            <div className="flex-1">
              <p className="font-bold">{row.title}</p>
              <p className="text-sm text-muted-foreground">{row.sub}</p>
            </div>
            {row.done ? (
              <span className="flex size-10 items-center justify-center rounded-full bg-success text-success-foreground">
                <CheckIcon className="size-5" aria-hidden />
              </span>
            ) : (
              <ProgressRing value={row.pct} size={44} className={row.ring} />
            )}
          </Card>
        ))}
      </section>

      {/* Up next (reference: gym "Up next at your club") */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Upcoming</h2>
          <span className="text-sm text-muted-foreground">View all</span>
        </div>
        <Card className="flex-row items-center gap-4 px-4 py-4">
          <div className="w-11 text-center">
            <p className="eyebrow">Jan</p>
            <p className="display-number text-3xl">08</p>
          </div>
          <div className="flex-1">
            <p className="eyebrow">Course</p>
            <p className="font-bold">Sample Course</p>
            <p className="text-sm text-muted-foreground">7:00 pm · NUS</p>
          </div>
          <Badge variant="success">Included</Badge>
        </Card>
      </section>

      {/* Arrow rows (reference: "Your member card →", "Membership details →") */}
      <div className="flex flex-col gap-2">
        {['Your member card', 'Membership details'].map((label) => (
          <Card key={label} className="flex-row items-center justify-between px-4 py-4">
            <span className="font-bold">{label}</span>
            <ArrowRightIcon className="size-5" aria-hidden />
          </Card>
        ))}
      </div>

      {/* Segmented control + status badges */}
      <Tabs defaultValue="gave">
        <TabsList className="h-10! w-full">
          <TabsTrigger value="gave">I gave</TabsTrigger>
          <TabsTrigger value="received">I received</TabsTrigger>
        </TabsList>
      </Tabs>
      <div className="flex flex-wrap gap-2">
        <Badge variant="soft">New</Badge>
        <Badge variant="neutral">Contacted</Badge>
        <Badge variant="warning">In progress</Badge>
        <Badge variant="success-solid">Closed won</Badge>
        <Badge variant="danger">Closed lost</Badge>
        <Badge variant="success">Included · S$0</Badge>
        <Badge variant="warning">VIP only</Badge>
        <Badge variant="soft">Registered</Badge>
      </div>

      {/* Form: filled inputs, no borders (reference: "Find a provider") */}
      <section className="flex flex-col gap-4 pt-2">
        <Field>
          <FieldLabel htmlFor="demo-email" className="font-bold">
            Email
          </FieldLabel>
          <Input id="demo-email" type="email" placeholder="e.g. member@sample.test" className="h-12 px-4" />
        </Field>
        <Field>
          <FieldLabel htmlFor="demo-password" className="font-bold">
            Password
          </FieldLabel>
          <Input id="demo-password" type="password" placeholder="Your password" className="h-12 px-4" />
        </Field>
        <Button size="xl" className="w-full">
          Upload proof of payment
        </Button>
        <Button size="xl" variant="outline" className="w-full">
          Request an invoice instead
        </Button>
      </section>

      <Card className="gap-2 px-4 py-4">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Subtotal (excl. GST)</span>
          <span>S$300.00</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">GST 9%</span>
          <span>S$27.00</span>
        </div>
        <div className="mt-1 flex justify-between border-t pt-3 font-bold">
          <span>Total</span>
          <span>S$327.00</span>
        </div>
      </Card>

      <Card className="gap-4 px-4 py-4">
        <p className="eyebrow">Appearance · dev preview</p>
        <AppearanceSettings />
      </Card>
    </main>
  )
}
