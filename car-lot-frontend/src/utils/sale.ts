// Small helpers that turn raw sale data into text for the screen.
import { Banknote, CalendarClock, type LucideIcon } from 'lucide-react'
import type { PickedCar } from '../types/expense'
import type { PaymentTerms, PickedCustomer, Sale, SaleStatus } from '../types/sale'
import { dateText, formatTime } from '../i18n/format'
import { t } from '../i18n'

export const STATUSES: { value: SaleStatus; label: string }[] = [
  { value: 'RESERVED', label: t('Reserved') },
  { value: 'COMPLETED', label: t('Completed') },
  { value: 'CANCELLED', label: t('Cancelled') },
]

export const TERMS: { value: PaymentTerms; label: string; icon: LucideIcon }[] = [
  { value: 'CASH', label: t('Cash'), icon: Banknote },
  { value: 'INSTALLMENT', label: t('Installments'), icon: CalendarClock },
]

// A link can open the list already filtered: /sales?status=RESERVED&terms=INSTALLMENT (the dashboard does this).
// A missing or unknown value means "all".
export function filtersFromAddress(search: string): { status: SaleStatus | 'all'; terms: PaymentTerms | 'all' } {
  const params = new URLSearchParams(search)
  const status = params.get('status')
  const terms = params.get('terms')
  return {
    status: STATUSES.find((s) => s.value === status)?.value ?? 'all',
    terms: TERMS.find((t) => t.value === terms)?.value ?? 'all',
  }
}

export const statusLabel = (status: SaleStatus) => STATUSES.find((s) => s.value === status)?.label ?? status
export const termsLabel = (terms: PaymentTerms) => TERMS.find((t) => t.value === terms)?.label ?? terms

// "2026-11-23T14:05:11" -> "23 Nov 2026, 14:05". The server sends the time without a zone, so it is read as local time.
export function formatDateTime(value: string): string {
  const date = new Date(value)
  const day = dateText(date, { day: 'numeric', month: 'short', year: 'numeric' })
  const time = formatTime(date)
  return `${day}, ${time}`
}

// Just the day part: "23 Nov 2026"
export function formatDateOnly(value: string): string {
  return dateText(new Date(value), { day: 'numeric', month: 'short', year: 'numeric' })
}

// How much of the price is paid, 0 to 100
export function paidPercent(sale: Pick<Sale, 'paidAmount' | 'salePrice'>): number {
  if (sale.salePrice <= 0) return 0
  return Math.max(0, Math.min(100, Math.round((sale.paidAmount / sale.salePrice) * 100)))
}

// The car and the customer of a sale, the way the pickers show them
export function carOfSale(sale: Sale): PickedCar {
  return { id: sale.carId, name: sale.carName, plate: sale.carPlateNumber }
}

export function customerOfSale(sale: Sale): PickedCustomer {
  return { id: sale.customerId, name: sale.customerName, phone: sale.customerPhone }
}
