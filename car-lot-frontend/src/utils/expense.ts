// Small helpers that turn raw expense data into text for the screen.
import { Droplets, Ellipsis, FileText, Handshake, ShieldCheck, Wrench, type LucideIcon } from 'lucide-react'
import type { Expense, ExpenseCategory, ExpensePeriod, ExpenseTotalParams, PickedCar } from '../types/expense'
import { num, dateText } from '../i18n/format'
import { t } from '../i18n'

export const CATEGORIES: { value: ExpenseCategory; label: string; icon: LucideIcon }[] = [
  { value: 'REPAIR', label: t('Repair'), icon: Wrench },
  { value: 'WASH', label: t('Wash'), icon: Droplets },
  { value: 'PAPERS', label: t('Papers'), icon: FileText },
  { value: 'INSURANCE', label: t('Insurance'), icon: ShieldCheck },
  { value: 'BROKER_COMMISSION', label: t('Broker commission'), icon: Handshake },
  { value: 'OTHER', label: t('Other'), icon: Ellipsis },
]

export function categoryInfo(category: ExpenseCategory) {
  return CATEGORIES.find((c) => c.value === category) ?? CATEGORIES[CATEGORIES.length - 1]
}

// 45000 -> "45,000 MRU"
export function money(amount: number): string {
  return `${num(amount)} ${t('MRU')}`
}

// "2026-11-23" -> "23 Nov 2026". We build the date from its parts: new Date("2026-11-23") means midnight in UTC,
// which can show the day before in some time zones.
export function formatDay(day: string): string {
  const [y, m, d] = day.split('-').map(Number)
  return dateText(new Date(y, m - 1, d), { day: 'numeric', month: 'short', year: 'numeric' })
}

const pad = (n: number) => String(n).padStart(2, '0')
export const toIso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const todayIso = () => toIso(new Date())

// The dates a period chip stands for. "month" = this calendar month, "last" = the one before it.
// Shared by the expenses and the sales lists (each one names the two dates differently, see below).
export function periodDates(period: ExpensePeriod, from: string, to: string): { from?: string; to?: string } {
  const now = new Date()
  if (period === 'month') {
    return { from: toIso(new Date(now.getFullYear(), now.getMonth(), 1)), to: toIso(new Date(now.getFullYear(), now.getMonth() + 1, 0)) }
  }
  if (period === 'last') {
    return { from: toIso(new Date(now.getFullYear(), now.getMonth() - 1, 1)), to: toIso(new Date(now.getFullYear(), now.getMonth(), 0)) }
  }
  if (period === 'custom') return { from: from || undefined, to: to || undefined }
  return {}
}

export function periodRange(period: ExpensePeriod, from: string, to: string): Pick<ExpenseTotalParams, 'spentFrom' | 'spentTo'> {
  const dates = periodDates(period, from, to)
  return { spentFrom: dates.from, spentTo: dates.to }
}

// The car of an expense, the way the pickers show it
export function carOf(expense: Expense): PickedCar {
  return { id: expense.carId, name: expense.carName, plate: expense.carPlateNumber }
}
