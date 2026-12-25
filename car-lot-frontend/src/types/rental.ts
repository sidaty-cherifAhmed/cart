// TypeScript shapes of the rental data. They mirror the backend DTOs
// (RentalResponse.java, RentalRequest.java, UpdateRentalRequest.java, ReturnRentalRequest.java,
//  CloseRentalRequest.java, RentalSearchCriteria.java, RentalStatus.java).
import type { ExpensePeriod } from './expense'

export type RentalStatus = 'ACTIVE' | 'CLOSED' | 'CANCELLED'

// What the API returns for a rental, with a short description of the car, the customer and the staff.
// The money fields stay null until the car is returned: the total depends on the real return time, damage and fuel.
export interface Rental {
  id: number
  status: RentalStatus
  startAt: string // "2026-11-23T14:05:11"
  expectedReturnAt: string
  actualReturnAt: string | null // null until the car is returned
  dailyRate: number // copied from the car (or negotiated) when the rental was opened
  startMileageKm: number
  endMileageKm: number | null
  startFuelPercent: number | null
  endFuelPercent: number | null
  damageNotes: string | null
  damageAmount: number | null
  fuelCharge: number | null
  totalAmount: number | null // days x rate + damage + fuel; null until returned
  paidAmount: number
  remainingAmount: number | null // total minus paid; null until returned
  notes: string | null
  createdAt: string
  carId: number
  carName: string
  carPlateNumber: string | null
  customerId: number
  customerName: string
  customerPhone: string
  openedById: number
  openedByName: string
  closedById: number | null
  closedByName: string | null
}

// Body of POST /api/rentals (a customer takes a car). There is no deposit: the customer pays after the return.
export interface RentalRequest {
  carId: number
  customerId: number
  startAt?: string | null // "2026-11-23T14:05:00"; left out = now; the future is refused
  expectedReturnAt: string // must be in the future
  dailyRate?: number | null // left out = the car's daily rate
  startMileageKm?: number | null // left out = the car's mileage
  startFuelPercent?: number | null // 0 to 100
  notes?: string | null
}

// Body of PUT /api/rentals/{id}: only these two can change, and only before the car is returned
export interface UpdateRentalRequest {
  expectedReturnAt: string
  notes?: string | null // full replacement: left out = the old notes are cleared
}

// Body of PATCH /api/rentals/{id}/return: what the staff found when the car came back
export interface ReturnRentalRequest {
  returnedAt?: string | null // left out = now; the future is refused
  endMileageKm: number // cannot be lower than the start mileage
  endFuelPercent?: number | null // 0 to 100
  damageNotes?: string | null
  damageAmount?: number | null // left out = 0
  fuelCharge?: number | null // left out = 0
}

// Search filters (RentalSearchCriteria.java + paging/sorting params). All optional.
export interface RentalSearchParams {
  q?: string // one box: customer name or phone, car brand, model or plate
  status?: RentalStatus
  carId?: number
  customerId?: number
  overdue?: boolean // true = still out and past the expected return time
  unpaid?: boolean // true = returned, but not fully paid yet
  startedFrom?: string // "2026-11-01"
  startedTo?: string
  page?: number // zero-based
  size?: number // 1 to 50
  sortBy?: 'startAt' | 'expectedReturnAt' | 'actualReturnAt' | 'totalAmount' | 'createdAt' // the only five the backend allows
  direction?: 'ASC' | 'DESC'
}

// The quick views of the list: they mix the status with the two special filters
export type RentalView = 'all' | 'out' | 'overdue' | 'unpaid' | 'closed' | 'cancelled'

// What the user picked in the filter bar
export interface RentalFiltersValue {
  text: string
  view: RentalView
  period: ExpensePeriod // by the day the rental started
  from: string // used when period is "custom"
  to: string
  sort: string // "sortBy:direction", e.g. "expectedReturnAt:ASC"
}

// What the rental's page hands to the windows that open on top of it
// (routes rentals/:id/edit, rentals/:id/return and rentals/:id/payments/new)
export interface RentalOutlet {
  rental: Rental
  reload: () => void // ask the rental and its payments again after something was saved
}
