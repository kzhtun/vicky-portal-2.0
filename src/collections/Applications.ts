import type { CollectionConfig } from 'payload'

import { adminOnly, staffOrOwner, workflowFieldOnly } from '@/access/roles'
import { copyUserName } from '@/hooks/copy-user-name'
import { isStaff } from '@/lib/roles'
import { guardStatus } from '@/hooks/guard-status'
import { APPLICATION_STATUSES, applicationMachine, options, TIERS } from '@/lib/status'

/**
 * Membership applications (brief §7 `applications`). Created by the public apply form;
 * an admin approves or rejects them with `approveApplication` / `rejectApplication`
 * (src/server/services/applications.ts) — the status is never edited by hand.
 */
export const Applications: CollectionConfig = {
  slug: 'applications',
  admin: {
    useAsTitle: 'applicantName',
    defaultColumns: ['applicantName', 'tier', 'status', 'createdAt'],
    group: 'Membership',
  },
  access: {
    create: adminOnly,
    read: staffOrOwner('applicant'),
    update: adminOnly,
    delete: adminOnly,
  },
  hooks: {
    beforeChange: [
      guardStatus({ machine: applicationMachine, initial: 'pending' }),
      copyUserName('applicant', 'applicantName'),
    ],
  },
  fields: [
    { name: 'applicant', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'applicantName', type: 'text', admin: { hidden: true } },
    { name: 'tier', label: 'Tier applied for', type: 'select', required: true, options: options(TIERS) },
    { name: 'referralSource', label: 'How did you hear about us?', type: 'text' },
    { name: 'message', label: "Applicant's message", type: 'textarea' },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      options: options(APPLICATION_STATUSES),
      access: { update: workflowFieldOnly },
      admin: { position: 'sidebar', readOnly: true, description: 'Changed with the Approve / Reject buttons.' },
    },
    {
      name: 'reviewedBy',
      type: 'relationship',
      relationTo: 'users',
      access: { create: workflowFieldOnly, update: workflowFieldOnly },
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'reviewedAt',
      type: 'date',
      access: { create: workflowFieldOnly, update: workflowFieldOnly },
      admin: { position: 'sidebar', readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
    },
    { name: 'reviewNote', label: 'Review note (staff only)', type: 'textarea', access: { read: ({ req }) => isStaff(req.user) } },
  ],
}
