// Talks to the backend's /api/dashboard endpoints (see DashboardController.java).
import type { Attention, Money, Stock, Trends } from '../types/dashboard'
import { api } from './client'

// GET /api/dashboard/money: this month against last month (collected, expenses, net), what customers owe,
// the money collected on each day of this month, and this month's expenses by category.
export async function getMoney(): Promise<Money> {
  const { data } = await api.get<Money>('/api/dashboard/money')
  return data
}

// GET /api/dashboard/trends: the last 6 months (oldest first): money collected, money spent, sales completed.
export async function getTrends(): Promise<Trends> {
  const { data } = await api.get<Trends>('/api/dashboard/trends')
  return data
}

// GET /api/dashboard/stock: cars by status, the value of the stock for sale, the cars that waited too long,
// and how many of the rentable cars are out now.
export async function getStock(): Promise<Stock> {
  const { data } = await api.get<Stock>('/api/dashboard/stock')
  return data
}

// GET /api/dashboard/attention: what needs action today (late rentals, rentals waiting for payment,
// late installments, reservations that wait too long). The numbers are computed by the database.
export async function getAttention(): Promise<Attention> {
  const { data } = await api.get<Attention>('/api/dashboard/attention')
  return data
}
