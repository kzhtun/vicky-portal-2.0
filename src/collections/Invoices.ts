import type { CollectionConfig } from 'payload'

import { staffOnly, staffOrOwner, staffWorkflowOnly, workflowFieldOnly } from '@/access/roles'
import { moneyField } from '@/fields/money'
import { copyUserName } from '@/hooks/copy-user-name'
import { guardStatus } from '@/hooks/guard-status'
import { INVOICE_STATUSES, invoiceMachine, options, PAYMENT_METHODS } from '@/lib/status'

/** Fields only a service may write (numbers, amounts, payment confirmation). */
const locked = { create: workflowFieldOnly, update: workflowFieldOnly }

/**
 * Invoices (brief §7 `invoices`). Created by a service (approve application; later renewals and orders)
 * with subtotal / GST / total from the `settings` global. Paid only through `confirmPayment`.
 * Never deleted — accounting records.
 */
export const Invoices: CollectionConfig = {
  slug: 'invoices',
  admin: {
    useAsTitle: 'number',
    defaultColumns: ['number', 'memberName', 'total', 'status', 'dueDate'],
    group: 'Finance',
  },
  access: {
    create: staffWorkflowOnly,
    read: staffOrOwner('member'),
    update: staffOnly,
    delete: () => false,
  },
  hooks: {
    beforeChange: [
      guardStatus({ machine: invoiceMachine, initial: 'unpaid' }),
      copyUserName('member', 'memberName'),
    ],
  },
  fields: [
    { name: 'number', type: 'text', required: true, unique: true, access: locked, admin: { readOnly: true } },
    { name: 'member', type: 'relationship', relationTo: 'users', required: true, index: true, access: locked, admin: { readOnly: true } },
    { name: 'memberName', type: 'text', admin: { hidden: true } },
    { name: 'membership', type: 'relationship', relationTo: 'memberships', access: locked, admin: { readOnly: true } },
    { name: 'description', type: 'text', required: true, access: locked, admin: { readOnly: true } },
    {
      type: 'row',
      fields: [
        { ...moneyField({ name: 'subtotal', label: 'Subtotal (before GST)', required: true, readOnly: true, width: '33%' }), access: locked },
        { ...moneyField({ name: 'gst', label: 'GST', required: true, readOnly: true, width: '33%' }), access: locked },
        { ...moneyField({ name: 'total', label: 'Total', required: true, readOnly: true, width: '33%' }), access: locked },
      ],
    },
    { name: 'gstRate', label: 'GST rate (%)', type: 'number', required: true, access: locked, admin: { readOnly: true } },
    {
      type: 'row',
      fields: [
        { name: 'issueDate', type: 'date', required: true, access: locked, admin: { readOnly: true, width: '50%' } },
        { name: 'dueDate', type: 'date', required: true, access: locked, admin: { readOnly: true, width: '50%' } },
      ],
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'unpaid',
      options: options(INVOICE_STATUSES),
      access: { update: workflowFieldOnly },
      admin: { position: 'sidebar', readOnly: true, description: 'Paid only with Confirm payment (Finance).' },
    },
    { name: 'paymentMethod', type: 'select', options: options(PAYMENT_METHODS), admin: { position: 'sidebar' } },
    {
      name: 'paymentReference',
      type: 'text',
      admin: { position: 'sidebar', description: 'PayNow / bank reference from the member or the bank statement.' },
    },
    { name: 'paidAt', type: 'date', access: locked, admin: { position: 'sidebar', readOnly: true, date: { pickerAppearance: 'dayAndTime' } } },
    { name: 'confirmedBy', type: 'relationship', relationTo: 'users', access: locked, admin: { position: 'sidebar', readOnly: true } },
  ],
}
