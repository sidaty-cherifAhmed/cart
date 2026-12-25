// Talks to the backend's /api/customers endpoints (see CustomerController.java).
import type { BlacklistRequest, Customer, CustomerRequest, CustomerSearchParams, DocumentType } from '../types/customer'
import type { Page } from '../types/page'
import { api } from './client'

// GET /api/customers?q=2233&blacklisted=false&page=0&size=20&sortBy=fullName&direction=ASC
// Every filter is optional. Errors arrive as ApiError (see client.ts).
export async function searchCustomers(params: CustomerSearchParams = {}): Promise<Page<Customer>> {
  // axios already skips undefined values; we also drop empty strings,
  // so an empty search box doesn't send "?q=" to the server.
  const cleaned = Object.fromEntries(Object.entries(params).filter(([, value]) => value !== ''))

  const { data } = await api.get<Page<Customer>>('/api/customers', { params: cleaned })
  return data
}

// GET /api/customers/{id}. A missing customer arrives as ApiError with status 404.
export async function getCustomer(id: number): Promise<Customer> {
  const { data } = await api.get<Customer>(`/api/customers/${id}`)
  return data
}

// GET /api/customers/{id}/documents/{type}: the ID or license photo.
// These images are private: the backend demands the login token and forbids caching, and an <img> tag
// cannot send the token. So we download the bytes with axios (which adds the token) and the caller
// shows them from memory with URL.createObjectURL. A missing document arrives as ApiError 404.
export async function getCustomerDocument(id: number, type: DocumentType): Promise<Blob> {
  const { data } = await api.get<Blob>(`/api/customers/${id}/documents/${type}`, { responseType: 'blob' })
  return data
}

// POST /api/customers. Returns the created customer.
// A bad field arrives as ApiError("Full name is required"), a duplicate as ApiError 409
// ("A customer with this phone already exists").
export async function createCustomer(request: CustomerRequest): Promise<Customer> {
  const { data } = await api.post<Customer>('/api/customers', request)
  return data
}

// PUT /api/customers/{id}. Full replacement: send every field; an optional one left out is CLEARED.
export async function updateCustomer(id: number, request: CustomerRequest): Promise<Customer> {
  const { data } = await api.put<Customer>(`/api/customers/${id}`, request)
  return data
}

// PATCH /api/customers/{id}/blacklist. Returns the updated customer.
// Blacklisting needs a reason (otherwise ApiError 400 "A reason is required to blacklist a customer");
// removing the customer from the blacklist clears the reason on the server.
export async function setCustomerBlacklist(id: number, blacklisted: boolean, reason?: string): Promise<Customer> {
  const body: BlacklistRequest = { blacklisted, reason: blacklisted ? reason : null }
  const { data } = await api.patch<Customer>(`/api/customers/${id}/blacklist`, body)
  return data
}

// DELETE /api/customers/{id}. Refused with 409 if the customer has sales or rentals:
// "This customer has sales or rentals and cannot be deleted. Blacklist the customer instead."
export async function deleteCustomer(id: number): Promise<void> {
  await api.delete(`/api/customers/${id}`)
}

// PUT /api/customers/{id}/documents/{type} as multipart form data (field name "file").
// Uploads the ID or license photo, or REPLACES the one already there (the server deletes the old file).
// The backend accepts JPG, PNG and WEBP up to 5 MB. Returns the updated customer.
export async function uploadCustomerDocument(id: number, type: DocumentType, file: File): Promise<Customer> {
  const form = new FormData()
  form.append('file', file)
  // No Content-Type header here: the browser adds it, with the boundary multipart needs
  const { data } = await api.put<Customer>(`/api/customers/${id}/documents/${type}`, form)
  return data
}

// DELETE /api/customers/{id}/documents/{type}. A document that does not exist arrives as ApiError 404.
export async function deleteCustomerDocument(id: number, type: DocumentType): Promise<void> {
  await api.delete(`/api/customers/${id}/documents/${type}`)
}
