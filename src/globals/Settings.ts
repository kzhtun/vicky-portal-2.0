import type { FieldAccess, GlobalConfig } from 'payload'

import { adminOnly } from '@/access/roles'
import { moneyField } from '@/fields/money'
import { rateToBasisPoints } from '@/lib/gst'

/** Field access: any logged-in user (members, applicants paying, staff). */
const loggedIn: FieldAccess = ({ req: { user } }) => !!user

/**
 * Portal settings (brief §8 "Settings"). Prices and GST are public — the tiers page needs them.
 * Payment and invoice details are for logged-in users only. Only admin may change anything.
 */
export const Settings: GlobalConfig = {
  slug: 'settings',
  label: 'Settings',
  admin: {
    description: 'Membership prices, GST, payment and invoice details. Changes apply to new invoices only.',
  },
  access: {
    read: () => true,
    update: adminOnly,
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Membership & GST',
          fields: [
            {
              name: 'fees',
              label: 'Annual membership fees',
              type: 'group',
              fields: [
                {
                  type: 'row',
                  fields: [
                    moneyField({ name: 'ordinary', label: 'Ordinary', required: true, defaultValue: 36800, width: '33%' }),
                    moneyField({ name: 'vip', label: 'VIP', required: true, defaultValue: 166800, width: '33%' }),
                    moneyField({
                      name: 'company',
                      label: 'Company / Listed Company',
                      description: 'To confirm with Vicky. Leave empty until the price is decided.',
                      width: '33%',
                    }),
                  ],
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'gstRate',
                  label: 'GST rate (%)',
                  type: 'number',
                  required: true,
                  defaultValue: 9,
                  min: 0,
                  max: 100,
                  validate: (value: unknown) => {
                    try {
                      if (typeof value === 'number' && rateToBasisPoints(value) >= 0) return true
                    } catch {
                      // falls through to the message
                    }
                    return 'Enter a rate between 0 and 100, at most 2 decimals.'
                  },
                },
                {
                  name: 'feesIncludeGst',
                  label: 'Membership fees include GST',
                  type: 'checkbox',
                  defaultValue: true,
                  admin: {
                    description: 'On: S$368 is the total paid. Off: GST is added on top. (To confirm with Vicky.)',
                  },
                },
              ],
            },
          ],
        },
        {
          label: 'Payment',
          fields: [
            {
              name: 'payment',
              type: 'group',
              access: { read: loggedIn },
              fields: [
                {
                  name: 'qrImage',
                  label: 'Payment QR code (PayNow)',
                  type: 'upload',
                  relationTo: 'media',
                  admin: { description: 'Shown to members when they pay by QR.' },
                },
                {
                  name: 'qrInstructions',
                  label: 'QR payment instructions',
                  type: 'textarea',
                  admin: { description: 'E.g. PayNow UEN and what to put in the reference.' },
                },
                {
                  name: 'cryptoEnabled',
                  label: 'Crypto payments',
                  type: 'checkbox',
                  defaultValue: false,
                  admin: { readOnly: true, description: 'Placeholder — not available in this version.' },
                },
              ],
            },
          ],
        },
        {
          label: 'Invoices',
          fields: [
            {
              name: 'invoice',
              type: 'group',
              access: { read: loggedIn },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'companyName', label: 'Company name', type: 'text' },
                    { name: 'uen', label: 'UEN', type: 'text' },
                    { name: 'gstRegNo', label: 'GST registration no.', type: 'text' },
                  ],
                },
                { name: 'address', type: 'textarea' },
                { name: 'bankDetails', label: 'Bank transfer details', type: 'textarea' },
                {
                  name: 'paymentTermsDays',
                  label: 'Payment terms (days)',
                  type: 'number',
                  required: true,
                  defaultValue: 14,
                  min: 0,
                  max: 365,
                },
                { name: 'footerNote', label: 'Footer note', type: 'textarea' },
              ],
            },
          ],
        },
        {
          label: 'Storage',
          fields: [
            {
              name: 'storageLimitGb',
              label: 'Storage per member (GB)',
              type: 'number',
              required: true,
              defaultValue: 10,
              min: 0,
              access: { read: loggedIn },
            },
          ],
        },
      ],
    },
  ],
}
