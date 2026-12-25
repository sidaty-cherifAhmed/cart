// Talks to the backend's /api/expenses endpoints (see ExpenseController.java).
import type {
  Expense,
  ExpenseRequest,
  ExpenseSearchParams,
  ExpenseTotal,
  ExpenseTotalParams,
} from '../types/expense'
import type { Page } from '../types/page'
import { api } from './client'

// axios skips undefined values; we also drop empty strings, so an empty box doesn't send "?text="
function clean(params: object) {
  return Object.fromEntries(Object.entries(params).filter(([, value]) => value !== ''))
}

// GET /api/expenses?carId=1&category=REPAIR&spentFrom=2026-11-01&spentTo=2026-11-30&sortBy=amount&direction=DESC
// Every filter is optional. Errors arrive as ApiError (see client.ts).
export async function searchExpenses(params: ExpenseSearchParams = {}): Promise<Page<Expense>> {
  const { data } = await api.get<Page<Expense>>('/api/expenses', { params: clean(params) })
  return data
}

// GET /api/expenses/total?... The sum and the number of the expenses that match the SAME filters as the search
// (without paging). Example: { carId: 1 } gives everything spent on car 1.
export async function getExpenseTotal(params: ExpenseTotalParams = {}): Promise<ExpenseTotal> {
  const { data } = await api.get<ExpenseTotal>('/api/expenses/total', { params: clean(params) })
  return data
}

// GET /api/expenses/{id}. A missing expense arrives as ApiError with status 404.
export async function getExpense(id: number): Promise<Expense> {
  const { data } = await api.get<Expense>(`/api/expenses/${id}`)
  return data
}

// POST /api/expenses. Returns the created expense. The creator is taken from the login token.
// A bad field arrives as ApiError("Amount must be greater than zero"), a car that does not exist as 404.
export async function createExpense(request: ExpenseRequest): Promise<Expense> {
  const { data } = await api.post<Expense>('/api/expenses', request)
  return data
}

// PUT /api/expenses/{id}. Full replacement: send every field. The car can be changed too
// (to fix an expense put on the wrong car); the creator never changes.
export async function updateExpense(id: number, request: ExpenseRequest): Promise<Expense> {
  const { data } = await api.put<Expense>(`/api/expenses/${id}`, request)
  return data
}

// DELETE /api/expenses/{id}. Permanent.
export async function deleteExpense(id: number): Promise<void> {
  await api.delete(`/api/expenses/${id}`)
}
