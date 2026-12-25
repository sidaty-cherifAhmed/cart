// TypeScript shapes of the payment data. They mirror the backend DTOs
// (PaymentResponse.java, PaymentRequest.java, PaymentSearchCriteria.java, PaymentType.java, PaymentMethod.java).

export type PaymentType = 'DEPOSIT' | 'DOWN_PAYMENT' | 'INSTALLMENT' | 'FULL_PAYMENT' | 'RENTAL_FEE' | 'REFUND'
export type PaymentMethod = 'CASH' | 'BANKILY' | 'MASRVI' | 'SEDAD' | 'BANK_TRANSFER' | 'OTHER'

// What the API returns for a payment. It belongs to a sale OR to a rental, so one of the two ids is null.
export interface Payment {
  id: number
  saleId: number | null
  rentalId: number | null
  type: PaymentType
  amount: number // whole MRU, always positive: a REFUND is money going back out
  method: PaymentMethod
  reference: string | null // wallet or bank transaction number; null for cash
  paidAt: string // "2026-11-23T14:05:11"
  receivedById: number
  receivedByName: string
  notes: string | null
}

// Body of POST /api/sales/{id}/payments. The receiver is the logged-in user.
// A payment cannot be edited or deleted afterwards: a mistake is fixed with a REFUND.
export interface PaymentRequest {
  type: PaymentType
  amount: number
  method: PaymentMethod
  reference?: string | null
  paidAt?: string | null // "2026-11-23T14:05:00"; left out = now; the future is refused
  notes?: string | null
}

// Search filters of the cashbook (PaymentSearchCriteria.java + paging/sorting params). All optional.
export interface PaymentSearchParams {
  saleId?: number
  type?: PaymentType
  method?: PaymentMethod
  receivedById?: number
  reference?: string // part of the transaction number
  amountFrom?: number
  amountTo?: number
  paidFrom?: string // "2026-11-01"
  paidTo?: string
  page?: number // zero-based
  size?: number // 1 to 50
  sortBy?: 'paidAt' | 'amount' // the only two the backend allows
  direction?: 'ASC' | 'DESC'
}

export type PaymentPeriod = 'all' | 'today' | 'month' | 'custom'

// What the user picked in the cashbook's filter bar
export interface PaymentFiltersValue {
  reference: string
  type: PaymentType | 'all'
  method: PaymentMethod | 'all'
  period: PaymentPeriod
  from: string // used when period is "custom"
  to: string
  sort: string // "sortBy:direction", e.g. "amount:DESC"
}
