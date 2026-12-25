// Talks to the backend's /api/rentals endpoints (see RentalController.java).
import type { Page } from '../types/page'
import type { Rental, RentalRequest, RentalSearchParams, ReturnRentalRequest, UpdateRentalRequest } from '../types/rental'
import { api } from './client'

// axios skips undefined values; we also drop empty strings, so an empty box doesn't send "?q="
function clean(params: object) {
  return Object.fromEntries(Object.entries(params).filter(([, value]) => value !== ''))
}

// GET /api/rentals?status=ACTIVE&overdue=true&unpaid=true&carId=2&startedFrom=2026-11-01&sortBy=totalAmount
// Every filter is optional. Errors arrive as ApiError (see client.ts).
export async function searchRentals(params: RentalSearchParams = {}): Promise<Page<Rental>> {
  const { data } = await api.get<Page<Rental>>('/api/rentals', { params: clean(params) })
  return data
}

// GET /api/rentals/{id}. A missing rental arrives as ApiError with status 404.
export async function getRental(id: number): Promise<Rental> {
  const { data } = await api.get<Rental>(`/api/rentals/${id}`)
  return data
}

// POST /api/rentals: a customer takes a car. The rental starts ACTIVE and the car becomes RENTED.
// Refused with 409 if the car is not available or the customer is blacklisted, and with 400 if the car is for
// sale only, or has no daily rate / mileage and none was sent.
export async function openRental(request: RentalRequest): Promise<Rental> {
  const { data } = await api.post<Rental>('/api/rentals', request)
  return data
}

// PUT /api/rentals/{id}: changes the expected return time and the notes of an ACTIVE rental that was not returned.
export async function updateRental(id: number, request: UpdateRentalRequest): Promise<Rental> {
  const { data } = await api.put<Rental>(`/api/rentals/${id}`, request)
  return data
}

// PATCH /api/rentals/{id}/return: the car comes back. The server counts the days and SAVES THE TOTAL
// (days x daily rate + damage + fuel). The rental stays ACTIVE until it is paid and closed.
export async function returnRental(id: number, request: ReturnRentalRequest): Promise<Rental> {
  const { data } = await api.patch<Rental>(`/api/rentals/${id}/return`, request)
  return data
}

// PATCH /api/rentals/{id}/close: allowed only after the return and when nothing is left to pay.
// The car goes back to AVAILABLE, or to MAINTENANCE when needsMaintenance is true.
export async function closeRental(id: number, needsMaintenance: boolean): Promise<Rental> {
  const { data } = await api.patch<Rental>(`/api/rentals/${id}/close`, { needsMaintenance })
  return data
}

// PATCH /api/rentals/{id}/cancel: only for an ACTIVE rental whose car was not returned yet. The car is AVAILABLE again.
export async function cancelRental(id: number): Promise<Rental> {
  const { data } = await api.patch<Rental>(`/api/rentals/${id}/cancel`)
  return data
}
