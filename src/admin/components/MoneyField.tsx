'use client'

import { FieldError, TextInput, useField } from '@payloadcms/ui'
import { mergeFieldStyles } from '@payloadcms/ui/shared'
import type { NumberFieldClientComponent } from 'payload'
import { type ChangeEvent, useMemo, useState } from 'react'

import { centsToInput, isCents, parseDollarsToCents } from '@/lib/money'

const toText = (value: unknown): string =>
  isCents(value) ? centsToInput(value) : value == null ? '' : String(value)

/**
 * S$ input for a money field stored as integer cents (see `src/fields/money.ts`).
 * Staff type "368" or "1,668.50"; the form keeps 36800 / 166850.
 * Text that is not a valid amount is passed through as-is so the field's
 * validation shows an error instead of silently keeping the old value.
 */
export const MoneyField: NumberFieldClientComponent = ({ field, path: pathFromProps, readOnly }) => {
  const path = pathFromProps ?? field.name
  const { value, setValue, showError, disabled } = useField<number | string | null>({ path })

  const [text, setText] = useState(() => toText(value))
  const [syncedValue, setSyncedValue] = useState(value)

  // Value changed from outside (form loaded, reset, another tab): show it.
  if (value !== syncedValue) {
    setSyncedValue(value)
    if (parseDollarsToCents(text) !== value) setText(toText(value))
  }

  // Width from `admin.width` (rows), same as Payload's own inputs.
  const style = useMemo(() => mergeFieldStyles(field), [field])
  const description = typeof field.admin?.description === 'string' ? field.admin.description : undefined

  return (
    <TextInput
      className="money-field"
      style={style}
      path={path}
      label={field.label}
      required={field.required}
      description={description}
      readOnly={readOnly || disabled}
      showError={showError}
      Error={<FieldError path={path} showError={showError} />}
      BeforeInput={<span className="money-field__prefix">S$</span>}
      placeholder="0.00"
      value={text}
      onChange={(e: ChangeEvent<HTMLInputElement>) => {
        const next = e.target.value
        setText(next)
        if (next.trim() === '') return setValue(null)
        const cents = parseDollarsToCents(next)
        setValue(cents ?? next)
      }}
    />
  )
}
