// The payment form keeps the amount as text (that is what <input> gives us).
// This file converts it into what the API expects (PaymentRequest) and checks the rules the backend checks.
// The same form records a payment on a sale or on a rental: PaymentTarget says what the money is for.
import type { PaymentMethod, PaymentRequest, PaymentType } from '../types/payment'
import type { Rental } from '../types/rental'
import type { Sale } from '../types/sale'
import { money, todayIso } from './expense'
import { allowsReference, methodInfo, needsReference } from './payment'
import { t } from '../i18n'

export interface PaymentFormValues {
  type: PaymentType
  amount: string
  method: PaymentMethod
  reference: string
  paidOn: string // the day, "2026-11-23"
  notes: string
}

// What the form needs to know about the thing being paid
export interface PaymentTarget {
  totalLabel: string // "Price" for a sale, "Total" for a rental
  total: number
  paid: number
  remaining: number
  types: PaymentType[] // the types the person can choose from
  startType: PaymentType // the type selected when the window opens
  title: string
  subtitle: string
}

// A sale: a deposit first, then the next payments, and a refund when the sale is cancelled
export function saleTarget(sale: Sale, types: PaymentType[]): PaymentTarget {
  const startType: PaymentType =
    sale.status === 'CANCELLED' ? 'REFUND' : sale.paidAmount === 0 ? 'DEPOSIT' : sale.paymentTerms === 'INSTALLMENT' ? 'INSTALLMENT' : 'FULL_PAYMENT'
  return {
    totalLabel: t('Price'),
    total: sale.salePrice,
    paid: sale.paidAmount,
    remaining: sale.remainingAmount,
    types: sale.status === 'CANCELLED' ? ['REFUND'] : types,
    startType,
    title: sale.status === 'CANCELLED' ? t('Record a refund') : t('Record a payment'),
    subtitle: `${sale.carName} · ${sale.customerName}`,
  }
}

// A rental: after the return the customer pays the total, in one or several RENTAL_FEE payments (no deposit, no refund)
export function rentalTarget(rental: Rental): PaymentTarget {
  return {
    totalLabel: t('Total'),
    total: rental.totalAmount ?? 0,
    paid: rental.paidAmount,
    remaining: rental.remainingAmount ?? 0,
    types: ['RENTAL_FEE'],
    startType: 'RENTAL_FEE',
    title: t('Record a payment'),
    subtitle: `${rental.carName} · ${rental.customerName}`,
  }
}

export function emptyPaymentForm(target: PaymentTarget): PaymentFormValues {
  return { type: target.startType, amount: '', method: 'CASH', reference: '', paidOn: todayIso(), notes: '' }
}

// Returns the request, or the message to show when something is wrong (the backend checks again anyway)
export function toPaymentRequest(values: PaymentFormValues, target: PaymentTarget): PaymentRequest | string {
  const amount = Number(values.amount)
  if (values.amount.trim() === '' || !Number.isInteger(amount) || amount <= 0) {
    return t('Enter the amount as a whole number greater than zero.')
  }

  if (values.type === 'REFUND') {
    if (amount > target.paid) return t('The refund is more than the money paid. Paid so far: {{amount}}.', { amount: money(target.paid) })
  } else if (amount > target.remaining) {
    return t('This payment is more than the remaining amount. Remaining: {{amount}}.', { amount: money(target.remaining) })
  }

  const reference = values.reference.trim()
  if (needsReference(values.method) && reference === '') {
    return t('Enter the transaction number from {{method}}.', { method: methodInfo(values.method).label })
  }

  const notes = values.notes.trim()
  return {
    type: values.type,
    amount,
    method: values.method,
    reference: allowsReference(values.method) && reference !== '' ? reference : null,
    // today = leave it out, the server uses the exact time now; an earlier day is sent as noon of that day
    paidAt: values.paidOn && values.paidOn !== todayIso() ? `${values.paidOn}T12:00:00` : null,
    notes: notes === '' ? null : notes,
  }
}
