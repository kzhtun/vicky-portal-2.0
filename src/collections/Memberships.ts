import type { Access, CollectionConfig } from 'payload'

import { adminOnly, isWorkflow, staffOrOwner, staffWorkflowOnly, workflowFieldOnly } from '@/access/roles'
import { moneyField } from '@/fields/money'
import { copyUserName } from '@/hooks/copy-user-name'
import { guardStatus } from '@/hooks/guard-status'
import { isAdmin, isStaff } from '@/lib/roles'
import { isManualMembershipChange, MEMBERSHIP_STATUSES, membershipMachine, options, PAYMENT_METHODS, TIERS } from '@/lib/status'

/** Admin edits by hand (tier, expiry, suspend); finance only through a service (confirm payment). */
const adminOrStaffWorkflow: Access = ({ req }) => isAdmin(req.user) || (isStaff(req.user) && isWorkflow(req))

/**
 * One membership per member (brief §7 `memberships`). Created when an application is approved
 * (status `approved` = awaiting payment); becomes `active` when Finance confirms the payment.
 */
export const Memberships: CollectionConfig = {
  slug: 'memberships',
  admin: {
    useAsTitle: 'memberName',
    defaultColumns: ['memberName', 'tier', 'status', 'expiryDate'],
    group: 'Membership',
  },
  access: {
    create: staffWorkflowOnly,
    read: staffOrOwner('member'),
    update: adminOrStaffWorkflow,
    delete: adminOnly,
  },
  hooks: {
    beforeChange: [
      guardStatus({ machine: membershipMachine, initial: 'approved', manual: isManualMembershipChange }),
      copyUserName('member', 'memberName'),
    ],
  },
  fields: [
    {
      name: 'member',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      unique: true,
      access: { update: workflowFieldOnly },
      admin: { readOnly: true },
    },
    { name: 'memberName', type: 'text', admin: { hidden: true } },
    { name: 'tier', type: 'select', required: true, options: options(TIERS) },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'approved',
      options: options(MEMBERSHIP_STATUSES),
      admin: {
        position: 'sidebar',
        description: '"Approved" = waiting for payment. Active comes from Confirm payment; you may suspend or reactivate here.',
      },
    },
    moneyField({ name: 'fee', label: 'Annual fee', required: true, description: 'Price when approved (renewals use this).' }),
    {
      type: 'row',
      fields: [
        { name: 'startDate', type: 'date', admin: { width: '50%' } },
        { name: 'expiryDate', type: 'date', index: true, admin: { width: '50%' } },
      ],
    },
    { name: 'paymentMethod', type: 'select', options: options(PAYMENT_METHODS) },
    {
      name: 'application',
      type: 'relationship',
      relationTo: 'applications',
      access: { update: workflowFieldOnly },
      admin: { position: 'sidebar', readOnly: true },
    },
  ],
}
