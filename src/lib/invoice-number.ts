/** Invoice numbers: VD-2026-0001 — prefix, year, running number per year. */
export const INVOICE_PREFIX = 'VD'

export const invoiceNumberPrefix = (year: number): string => `${INVOICE_PREFIX}-${year}-`

export const formatInvoiceNumber = (year: number, sequence: number): string => {
  if (!Number.isInteger(sequence) || sequence < 1) throw new RangeError(`Bad invoice sequence ${sequence}`)
  return `${invoiceNumberPrefix(year)}${String(sequence).padStart(4, '0')}`
}

/** Next number after the highest existing one for that year (e.g. from a DB query). */
export const nextInvoiceNumber = (year: number, latest?: string | null): string => {
  const prefix = invoiceNumberPrefix(year)
  const last = latest?.startsWith(prefix) ? Number(latest.slice(prefix.length)) : 0
  return formatInvoiceNumber(year, (Number.isInteger(last) ? last : 0) + 1)
}
