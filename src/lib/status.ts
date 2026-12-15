/**
 * Status machines for the membership flow. Pure — used by collection hooks (to refuse
 * illegal changes) and by services. Apply → approve → pay → active:
 *
 *   application  pending ──► approved | rejected
 *   membership   approved (awaiting payment) ──► active ──► expired ──► active (renewal)
 *                active ⇄ suspended (admin)
 *   invoice      unpaid ──► paid | void
 */

export const APPLICATION_STATUSES = ['pending', 'approved', 'rejected'] as const
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number]

export const MEMBERSHIP_STATUSES = ['approved', 'active', 'expired', 'suspended'] as const
export type MembershipStatus = (typeof MEMBERSHIP_STATUSES)[number]

export const INVOICE_STATUSES = ['unpaid', 'paid', 'void'] as const
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number]

export const TIERS = ['ordinary', 'vip', 'company'] as const
export type Tier = (typeof TIERS)[number]

export const PAYMENT_METHODS = ['qr', 'invoice'] as const
export type PaymentMethod = (typeof PAYMENT_METHODS)[number]

type Machine<S extends string> = Readonly<Record<S, readonly S[]>>

export const applicationMachine: Machine<ApplicationStatus> = {
  pending: ['approved', 'rejected'],
  approved: [],
  rejected: [],
}

export const membershipMachine: Machine<MembershipStatus> = {
  approved: ['active', 'suspended'],
  active: ['expired', 'suspended'],
  expired: ['active', 'suspended'],
  suspended: ['active'],
}

export const invoiceMachine: Machine<InvoiceStatus> = {
  unpaid: ['paid', 'void'],
  paid: [],
  void: [],
}

/** Changes staff may make by hand in /admin (everything else goes through a service). */
export const manualMembershipChanges: ReadonlyArray<[MembershipStatus, MembershipStatus]> = [
  ['active', 'suspended'],
  ['approved', 'suspended'],
  ['expired', 'suspended'],
  ['suspended', 'active'],
]

export const canTransition = <S extends string>(machine: Machine<S>, from: S, to: S): boolean =>
  from === to || (machine[from]?.includes(to) ?? false)

export const isManualMembershipChange = (from: MembershipStatus, to: MembershipStatus): boolean =>
  from === to || manualMembershipChanges.some(([f, t]) => f === from && t === to)

/** Title-case label for admin select options: 'vip' → 'VIP', 'unpaid' → 'Unpaid'. */
export const optionLabel = (value: string): string =>
  value === 'vip' ? 'VIP' : value === 'qr' ? 'QR code' : value[0].toUpperCase() + value.slice(1)

export const options = (values: readonly string[]) => values.map((value) => ({ value, label: optionLabel(value) }))
