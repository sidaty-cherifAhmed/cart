// Talks to the backend's /api/sales endpoints (see SaleController.java).
import type { Page } from '../types/page'
import type { Sale, SaleRequest, SaleSearchParams, UpdateSaleRequest } from '../types/sale'
import { api } from './client'

// axios skips undefined values; we also drop empty strings, so an empty box doesn't send "?q="
function clean(params: object) {
  return Object.fromEntries(Object.entries(params).filter(([, value]) => value !== ''))
}

// GET /api/sales?status=RESERVED&customerId=1&reservedFrom=2026-11-01&reservedTo=2026-11-30&sortBy=salePrice
// Every filter is optional. Errors arrive as ApiError (see client.ts).
export async function searchSales(params: SaleSearchParams = {}): Promise<Page<Sale>> {
  const { data } = await api.get<Page<Sale>>('/api/sales', { params: clean(params) })
  return data
}

// GET /api/sales/{id}. A missing sale arrives as ApiError with status 404.
export async function getSale(id: number): Promise<Sale> {
  const { data } = await api.get<Sale>(`/api/sales/${id}`)
  return data
}

// POST /api/sales: reserves a car for a customer. The sale starts as RESERVED and the car becomes RESERVED too.
// Refused with 409 if the car is not available or the customer is blacklisted, and with 400 if the car is
// for rent only or has no price at all.
export async function reserveSale(request: SaleRequest): Promise<Sale> {
  const { data } = await api.post<Sale>('/api/sales', request)
  return data
}

// PUT /api/sales/{id}: changes the price, terms, due date and notes of a RESERVED sale (full replacement).
// Refused with 409 once the sale is closed, and with 400 if the price is lower than the money already paid.
export async function updateSale(id: number, request: UpdateSaleRequest): Promise<Sale> {
  const { data } = await api.put<Sale>(`/api/sales/${id}`, request)
  return data
}

// PATCH /api/sales/{id}/complete: the car becomes SOLD. The sale must be fully paid first, cash or installment
// (409 with the reason otherwise).
export async function completeSale(id: number): Promise<Sale> {
  const { data } = await api.patch<Sale>(`/api/sales/${id}/complete`)
  return data
}

// PATCH /api/sales/{id}/cancel: the car becomes AVAILABLE again. Refused with 409 while the customer
// still has money paid (refund it first) and for a sale that is already closed.
export async function cancelSale(id: number): Promise<Sale> {
  const { data } = await api.patch<Sale>(`/api/sales/${id}/cancel`)
  return data
}
