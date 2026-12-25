// Talks to the backend's payment endpoints (see SalePaymentController.java and PaymentController.java).
import type { Page } from '../types/page'
import type { Payment, PaymentRequest, PaymentSearchParams } from '../types/payment'
import { api } from './client'

// GET /api/sales/{saleId}/payments: the payments of one sale, the oldest first (a plain list, not a page).
export async function listSalePayments(saleId: number): Promise<Payment[]> {
  const { data } = await api.get<Payment[]>(`/api/sales/${saleId}/payments`)
  return data
}

// POST /api/sales/{saleId}/payments: records a payment or a refund. The receiver is taken from the login token.
// Refused with 400 / 409 and a clear message when: the amount is more than what is left to pay (or, for a refund,
// more than what was paid), the reference is missing or already used, or the sale is cancelled (refunds only).
export async function addSalePayment(saleId: number, request: PaymentRequest): Promise<Payment> {
  const { data } = await api.post<Payment>(`/api/sales/${saleId}/payments`, request)
  return data
}

// GET /api/rentals/{rentalId}/payments: the payments of one rental, the oldest first.
export async function listRentalPayments(rentalId: number): Promise<Payment[]> {
  const { data } = await api.get<Payment[]>(`/api/rentals/${rentalId}/payments`)
  return data
}

// POST /api/rentals/{rentalId}/payments: records a payment for a rental. Only after the return, only the type
// RENTAL_FEE (no deposit, no refund), and never more than what is left to pay (400 / 409 with the reason).
export async function addRentalPayment(rentalId: number, request: PaymentRequest): Promise<Payment> {
  const { data } = await api.post<Payment>(`/api/rentals/${rentalId}/payments`, request)
  return data
}

// GET /api/payments?method=CASH&paidFrom=2026-11-21&paidTo=2026-11-21: the cashbook, all payments of the shop.
// Every filter is optional. The backend says this one should be owner only (roles are decided later).
export async function searchPayments(params: PaymentSearchParams = {}): Promise<Page<Payment>> {
  const cleaned = Object.fromEntries(Object.entries(params).filter(([, value]) => value !== ''))
  const { data } = await api.get<Page<Payment>>('/api/payments', { params: cleaned })
  return data
}
