// The customer form keeps every field as text (that is what <input> gives us).
// This file converts between that text and what the API expects (CustomerRequest).
import type { Customer, CustomerRequest } from '../types/customer'

export interface CustomerFormValues {
  fullName: string
  phone: string
  nationalId: string
  licenseNumber: string
  notes: string
}

export const EMPTY_CUSTOMER_FORM: CustomerFormValues = {
  fullName: '',
  phone: '',
  nationalId: '',
  licenseNumber: '',
  notes: '',
}

// "  " -> null (field left empty), " B-12 " -> "B-12"
function toText(text: string): string | null {
  const trimmed = text.trim()
  return trimmed === '' ? null : trimmed
}

export function toCustomerRequest(values: CustomerFormValues): CustomerRequest {
  return {
    fullName: values.fullName.trim(),
    phone: values.phone.trim(),
    nationalId: toText(values.nationalId),
    licenseNumber: toText(values.licenseNumber),
    notes: toText(values.notes),
  }
}

// The other way round: fills the form with an existing customer (for editing)
export function customerToFormValues(customer: Customer): CustomerFormValues {
  return {
    fullName: customer.fullName,
    phone: customer.phone,
    nationalId: customer.nationalId ?? '',
    licenseNumber: customer.licenseNumber ?? '',
    notes: customer.notes ?? '',
  }
}
