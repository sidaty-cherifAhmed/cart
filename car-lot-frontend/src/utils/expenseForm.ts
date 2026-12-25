// The expense form keeps the amount as text (that is what <input> gives us).
// This file converts between that text and what the API expects (ExpenseRequest).
import type { Expense, ExpenseCategory, ExpenseRequest, PickedCar } from '../types/expense'
import { carOf, todayIso } from './expense'
import { t } from '../i18n'

export interface ExpenseFormValues {
  car: PickedCar | null
  category: ExpenseCategory
  amount: string
  spentAt: string
  description: string
}

export function emptyExpenseForm(car: PickedCar | null = null): ExpenseFormValues {
  return { car, category: 'REPAIR', amount: '', spentAt: todayIso(), description: '' }
}

// Returns the request, or the message to show when something is wrong (the backend checks again anyway)
export function toExpenseRequest(values: ExpenseFormValues): ExpenseRequest | string {
  if (!values.car) return t('Choose the car this expense is for.')

  const amount = Number(values.amount)
  if (values.amount.trim() === '' || !Number.isInteger(amount) || amount <= 0) {
    return t('Enter the amount as a whole number greater than zero.')
  }

  const description = values.description.trim()
  return {
    carId: values.car.id,
    category: values.category,
    amount,
    spentAt: values.spentAt || undefined,
    description: description === '' ? null : description,
  }
}

// The other way round: fills the form with an existing expense (for editing)
export function expenseToFormValues(expense: Expense): ExpenseFormValues {
  return {
    car: carOf(expense),
    category: expense.category,
    amount: String(expense.amount),
    spentAt: expense.spentAt,
    description: expense.description ?? '',
  }
}
