'use client'

import type { DefaultCellComponentProps } from 'payload'

import { formatSGD, isCents } from '@/lib/money'

/** List-view cell for money fields: 36800 → "S$368.00". */
export const MoneyCell = ({ cellData }: DefaultCellComponentProps) => (
  <span>{isCents(cellData) ? formatSGD(cellData) : '—'}</span>
)
