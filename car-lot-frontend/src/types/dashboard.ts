// TypeScript shapes of the dashboard data. They mirror AttentionResponse.java, MoneyResponse.java,
// TrendsResponse.java and StockResponse.java.
import type { CarPurpose, CarStatus } from './car'
import type { ExpenseCategory } from './expense'

// One "needs action" card.
export interface AttentionItem {
  count: number // how many items need action; 0 means all good
  amount: number | null // the money still to collect, or null when the card has no money
  oldestDays: number | null // how many whole days the worst item has been waiting (0 = less than a day), or null
}

// GET /api/dashboard/attention
export interface Attention {
  overdueRentals: AttentionItem // cars that should already be back
  unpaidRentals: AttentionItem // cars that came back, the customer still owes money
  lateInstallments: AttentionItem // installment sales past their due date
  longReservations: AttentionItem // reservations blocking a car for too long
  reservationDaysLimit: number // what "too long" means for a reservation (from the backend settings)
}

// ---------- Money: GET /api/dashboard/money ----------
// "Collected" = the money really received (payments minus refunds). "Net" = collected minus expenses.
// All amounts are whole MRU.
export interface DayAmount {
  date: string // "2026-12-01"
  amount: number
}

export interface CategoryAmount {
  category: ExpenseCategory
  amount: number
}

export interface Money {
  collectedThisMonth: number
  collectedLastMonth: number // the whole last month
  collectedLastMonthSoFar: number // only the first days of last month, as many as this month has had: the fair comparison
  expensesThisMonth: number
  expensesLastMonth: number
  expensesLastMonthSoFar: number
  netThisMonth: number // can be negative
  owedToUs: number // what customers still owe after a rental return
  collectedByDay: DayAmount[] // every day of this month up to today (0 on a quiet day)
  expensesByCategory: CategoryAmount[] // this month, the biggest first; only categories that have expenses
}

// ---------- Trends: GET /api/dashboard/trends ----------
export interface MonthPoint {
  month: string // "2026-11"
  collected: number
  expenses: number
  sales: number // sales completed that month
}

export interface Trends {
  months: MonthPoint[] // the last 6 months, the oldest first, the current month last; a quiet month is all zeros
}

// ---------- Stock: GET /api/dashboard/stock ----------
export interface StatusCount {
  status: CarStatus
  count: number
}

export interface OldCar {
  id: number
  name: string // "Toyota Hilux"
  plateNumber: string | null
  purpose: CarPurpose
  askingPrice: number | null
  daysInStock: number
}

export interface Stock {
  totalCars: number
  byStatus: StatusCount[] // always the 5 statuses, in this order: AVAILABLE, RESERVED, RENTED, MAINTENANCE, SOLD
  availableStockValue: number // the asking prices of the available cars that are for sale
  oldStockDays: number // what "old stock" means (from the backend settings)
  oldStockCount: number // available cars older than that
  oldStock: OldCar[] // the oldest few of them, not all
  rentalFleet: { rentable: number; rentedNow: number }
}
