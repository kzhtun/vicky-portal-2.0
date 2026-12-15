import type { NumberField } from 'payload'

import { isCents } from '@/lib/money'

type Options = {
  name: string
  label: string
  required?: boolean
  defaultValue?: number
  description?: string
  /** Width inside a row, e.g. '33%'. */
  width?: string
  readOnly?: boolean
}

/**
 * A money field: stored as integer cents, typed and shown in S$ in the admin
 * (custom input `src/admin/components/MoneyField.tsx`).
 */
export const moneyField = ({ name, label, required, defaultValue, description, width, readOnly }: Options): NumberField => ({
  name,
  label,
  type: 'number',
  required,
  defaultValue,
  min: 0,
  validate: (value: unknown) => {
    if (value === null || value === undefined || value === '') {
      return required ? 'Enter an amount.' : true
    }
    return (isCents(value) && value >= 0) || 'Enter an amount in S$, e.g. 368 or 368.50.'
  },
  admin: {
    description,
    width,
    readOnly,
    components: {
      Field: '/admin/components/MoneyField#MoneyField',
      Cell: '/admin/components/MoneyCell#MoneyCell',
    },
  },
})
