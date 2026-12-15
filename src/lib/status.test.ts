import { describe, expect, it } from 'vitest'

import {
  applicationMachine,
  canTransition,
  invoiceMachine,
  isManualMembershipChange,
  membershipMachine,
  optionLabel,
} from './status'

describe('application status', () => {
  it('pending can be approved or rejected', () => {
    expect(canTransition(applicationMachine, 'pending', 'approved')).toBe(true)
    expect(canTransition(applicationMachine, 'pending', 'rejected')).toBe(true)
  })

  it('a decision is final', () => {
    expect(canTransition(applicationMachine, 'approved', 'pending')).toBe(false)
    expect(canTransition(applicationMachine, 'rejected', 'approved')).toBe(false)
    expect(canTransition(applicationMachine, 'approved', 'rejected')).toBe(false)
  })

  it('saving without a change is fine', () => {
    expect(canTransition(applicationMachine, 'approved', 'approved')).toBe(true)
  })
})

describe('membership status', () => {
  it('becomes active only from approved or expired', () => {
    expect(canTransition(membershipMachine, 'approved', 'active')).toBe(true)
    expect(canTransition(membershipMachine, 'expired', 'active')).toBe(true)
    expect(canTransition(membershipMachine, 'suspended', 'active')).toBe(true)
  })

  it('cannot go back to approved or expire before being active', () => {
    expect(canTransition(membershipMachine, 'active', 'approved')).toBe(false)
    expect(canTransition(membershipMachine, 'approved', 'expired')).toBe(false)
  })

  it('staff may only suspend or reactivate by hand', () => {
    expect(isManualMembershipChange('active', 'suspended')).toBe(true)
    expect(isManualMembershipChange('suspended', 'active')).toBe(true)
    // Activating needs a confirmed payment; expiring is the cron job's work.
    expect(isManualMembershipChange('approved', 'active')).toBe(false)
    expect(isManualMembershipChange('expired', 'active')).toBe(false)
    expect(isManualMembershipChange('active', 'expired')).toBe(false)
  })
})

describe('invoice status', () => {
  it('unpaid → paid or void, then final', () => {
    expect(canTransition(invoiceMachine, 'unpaid', 'paid')).toBe(true)
    expect(canTransition(invoiceMachine, 'unpaid', 'void')).toBe(true)
    expect(canTransition(invoiceMachine, 'paid', 'unpaid')).toBe(false)
    expect(canTransition(invoiceMachine, 'void', 'paid')).toBe(false)
  })
})

describe('optionLabel', () => {
  it('labels values for the admin', () => {
    expect(optionLabel('vip')).toBe('VIP')
    expect(optionLabel('qr')).toBe('QR code')
    expect(optionLabel('unpaid')).toBe('Unpaid')
  })
})
