// Small helpers that turn raw customer data into text for the screen.
import type { Customer } from '../types/customer'
import type { PickedCustomer } from '../types/sale'
import { dateText } from '../i18n/format'

// "2026-11-23T10:15:00" -> "23 Nov 2026"
export function formatDate(iso: string): string {
  return dateText(new Date(iso), { day: 'numeric', month: 'short', year: 'numeric' })
}

// The customer in the short form the pickers and the sale form use
export function toPickedCustomer(customer: Customer): PickedCustomer {
  return { id: customer.id, name: customer.fullName, phone: customer.phone }
}
