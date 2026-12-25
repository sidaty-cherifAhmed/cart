// TypeScript shapes of the sale data. They mirror the backend DTOs
// (SaleResponse.java, SaleRequest.java, UpdateSaleRequest.java, SaleSearchCriteria.java, SaleStatus.java, PaymentTerms.java).
import type { ExpensePeriod } from './expense'

export type SaleStatus = 'RESERVED' | 'COMPLETED' | 'CANCELLED'
export type PaymentTerms = 'CASH' | 'INSTALLMENT'

// What the API returns for a sale, with a short description of the car, the customer and the seller
export interface Sale {
  id: number
  status: SaleStatus
  paymentTerms: PaymentTerms
  salePrice: number // whole MRU
  paidAmount: number // all payments minus refunds
  remainingAmount: number // salePrice minus paidAmount
  reservedAt: string // "2026-11-23T14:05:11"
  soldAt: string | null // null until the sale is completed
  balanceDueDate: string | null // "2026-12-31", only for installment sales
  notes: string | null
  createdAt: string
  carId: number
  carName: string // "Toyota Hilux"
  carPlateNumber: string | null
  customerId: number
  customerName: string
  customerPhone: string
  sellerId: number
  sellerName: string
}

// Body of POST /api/sales (reserve a car). The seller is the logged-in user; the status always starts as RESERVED.
export interface SaleRequest {
  carId: number
  customerId: number
  paymentTerms: PaymentTerms
  salePrice?: number | null // left out = the car's asking price
  balanceDueDate?: string | null // only for INSTALLMENT
  notes?: string | null
}

// Body of PUT /api/sales/{id}: full replacement of these four fields (the car and the customer cannot change)
export interface UpdateSaleRequest {
  paymentTerms: PaymentTerms
  salePrice: number
  balanceDueDate?: string | null // left out = the old due date is cleared
  notes?: string | null
}

// Search filters (SaleSearchCriteria.java + paging/sorting params). All optional.
export interface SaleSearchParams {
  q?: string // one box: customer name or phone, car brand, model or plate
  status?: SaleStatus
  paymentTerms?: PaymentTerms
  carId?: number
  customerId?: number
  sellerId?: number
  priceFrom?: number
  priceTo?: number
  reservedFrom?: string // "2026-11-01"
  reservedTo?: string
  page?: number // zero-based
  size?: number // 1 to 50
  sortBy?: 'reservedAt' | 'soldAt' | 'salePrice' | 'createdAt' // the only four the backend allows
  direction?: 'ASC' | 'DESC'
}

// What the user picked in the filter bar
export interface SaleFiltersValue {
  text: string
  status: SaleStatus | 'all'
  terms: PaymentTerms | 'all'
  period: ExpensePeriod // by the day the car was reserved
  from: string // used when period is "custom"
  to: string
  sort: string // "sortBy:direction", e.g. "salePrice:DESC"
}

// The customer the user is filtering by, or the customer chosen in the form
export interface PickedCustomer {
  id: number
  name: string
  phone: string
}

// What the sale's page hands to the windows that open on top of it (routes sales/:id/edit and sales/:id/payments/new)
export interface SaleOutlet {
  sale: Sale
  reload: () => void // ask the sale and its payments again after something was saved
}
