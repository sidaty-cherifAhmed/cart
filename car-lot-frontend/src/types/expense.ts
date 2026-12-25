// TypeScript shapes of the expense data. They mirror the backend DTOs
// (ExpenseResponse.java, ExpenseRequest.java, ExpenseSearchCriteria.java, ExpenseTotalResponse.java, ExpenseCategory.java).

export type ExpenseCategory = 'REPAIR' | 'WASH' | 'PAPERS' | 'INSURANCE' | 'BROKER_COMMISSION' | 'OTHER'

// What the API returns for an expense, with a short description of the car and of who recorded it
export interface Expense {
  id: number
  carId: number
  carName: string // e.g. "Toyota Hilux"
  carPlateNumber: string | null
  category: ExpenseCategory
  amount: number // whole MRU
  spentAt: string // "2026-11-23"
  description: string | null
  createdById: number
  createdByName: string
  createdAt: string
}

// What we send to create or update an expense (a full replacement: send every field)
export interface ExpenseRequest {
  carId: number
  category: ExpenseCategory
  amount: number
  spentAt?: string // the backend refuses a date in the future; if left out, today is used (create) or the old date is kept (update)
  description?: string | null
}

// Search filters (ExpenseSearchCriteria.java + paging/sorting params). All optional.
export interface ExpenseSearchParams {
  carId?: number
  category?: ExpenseCategory
  createdById?: number
  text?: string // appears in the description
  spentFrom?: string // "2026-11-01"
  spentTo?: string
  amountFrom?: number
  amountTo?: number
  page?: number // zero-based
  size?: number // 1 to 50
  sortBy?: 'spentAt' | 'amount' | 'createdAt' // the only three the backend allows
  direction?: 'ASC' | 'DESC'
}

// The same filters as the search, without paging: the sum and the number of the matching expenses
export type ExpenseTotalParams = Omit<ExpenseSearchParams, 'page' | 'size' | 'sortBy' | 'direction'>

export interface ExpenseTotal {
  totalAmount: number
  count: number
}

export type ExpensePeriod = 'all' | 'month' | 'last' | 'custom'

// What the user picked in the filter bar
export interface ExpenseFiltersValue {
  text: string
  category: ExpenseCategory | 'all'
  period: ExpensePeriod
  from: string // used when period is "custom"
  to: string
  sort: string // "sortBy:direction", e.g. "amount:DESC"
}

// The car the user is filtering by, or the car chosen in the form
export interface PickedCar {
  id: number
  name: string // "Toyota Hilux"
  plate: string | null
  year?: number | null // only known when the car came from a search (the list shows it)
  askingPrice?: number | null // same: the sale form shows it as the default price
  dailyRate?: number | null // same: the rental form shows it as the default rate
  mileageKm?: number | null // same: the rental form starts from it
  purpose?: 'SALE' | 'RENT' | 'BOTH' // same: the forms explain why a car cannot be sold or rented
}

// What the expenses page hands to the windows that open on top of it (routes expenses/new and expenses/:id/edit)
export interface ExpenseOutlet {
  reload: () => void // ask the list (and the total) again after something was saved
}
