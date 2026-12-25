// Small helpers that turn raw payment data into text for the screen.
import { Banknote, Building2, Ellipsis, Landmark, Smartphone, Wallet, type LucideIcon } from 'lucide-react'
import type { Payment, PaymentMethod, PaymentPeriod, PaymentSearchParams, PaymentType } from '../types/payment'
import { periodDates, todayIso } from './expense'
import { num } from '../i18n/format'
import { t } from '../i18n'

// Every type, for showing a payment that already exists
export const TYPE_LABELS: Record<PaymentType, string> = {
  DEPOSIT: t('Deposit'),
  DOWN_PAYMENT: t('Down payment'),
  INSTALLMENT: t('Installment'),
  FULL_PAYMENT: t('Full payment'),
  RENTAL_FEE: t('Rental fee'),
  REFUND: t('Refund'),
}

// The types a person can choose when recording a payment for a SALE (RENTAL_FEE is for rentals only)
export const SALE_PAYMENT_TYPES: PaymentType[] = ['DEPOSIT', 'DOWN_PAYMENT', 'INSTALLMENT', 'FULL_PAYMENT', 'REFUND']

export const METHODS: { value: PaymentMethod; label: string; icon: LucideIcon }[] = [
  { value: 'CASH', label: t('Cash'), icon: Banknote },
  { value: 'BANKILY', label: t('Bankily'), icon: Smartphone },
  { value: 'MASRVI', label: t('Masrvi'), icon: Wallet },
  { value: 'SEDAD', label: t('Sedad'), icon: Building2 },
  { value: 'BANK_TRANSFER', label: t('Bank transfer'), icon: Landmark },
  { value: 'OTHER', label: t('Other'), icon: Ellipsis },
]

export const typeLabel = (type: PaymentType) => TYPE_LABELS[type] ?? type
export const methodInfo = (method: PaymentMethod) => METHODS.find((m) => m.value === method) ?? METHODS[METHODS.length - 1]

// A refund is money going back to the customer; everything else is money coming in
export const isMoneyOut = (type: PaymentType) => type === 'REFUND'

// The backend rule: cash has no reference, the wallets and the bank need one, "other" may have one
export const needsReference = (method: PaymentMethod) => method !== 'CASH' && method !== 'OTHER'
export const allowsReference = (method: PaymentMethod) => method !== 'CASH'

// "+300,000 MRU" for money in, "−50,000 MRU" for a refund
export function signedMoney(payment: Pick<Payment, 'type' | 'amount'>): string {
  const sign = isMoneyOut(payment.type) ? '−' : '+'
  return `${sign}${num(payment.amount)}`
}

// The dates a cashbook period chip stands for
export function paymentRange(period: PaymentPeriod, from: string, to: string): Pick<PaymentSearchParams, 'paidFrom' | 'paidTo'> {
  if (period === 'today') {
    const today = todayIso()
    return { paidFrom: today, paidTo: today }
  }
  const dates = periodDates(period, from, to)
  return { paidFrom: dates.from, paidTo: dates.to }
}
