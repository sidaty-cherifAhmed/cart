// The sale form keeps the price as text (that is what <input> gives us).
// This file converts between that text and what the API expects (SaleRequest, UpdateSaleRequest).
import type { PickedCar } from '../types/expense'
import type { PaymentTerms, PickedCustomer, Sale, SaleRequest, UpdateSaleRequest } from '../types/sale'
import { carOfSale, customerOfSale } from './sale'
import { t } from '../i18n'

export interface SaleFormValues {
  car: PickedCar | null
  customer: PickedCustomer | null
  terms: PaymentTerms
  price: string
  dueDate: string // only used for installments
  notes: string
}

export function emptySaleForm(car: PickedCar | null = null, customer: PickedCustomer | null = null): SaleFormValues {
  return { car, customer, terms: 'CASH', price: '', dueDate: '', notes: '' }
}

// Reads the price box. '' = nothing typed; a number; or null when the text is not a whole number above zero.
function readPrice(text: string): number | '' | null {
  if (text.trim() === '') return ''
  const price = Number(text)
  return Number.isInteger(price) && price > 0 ? price : null
}

const WRONG_PRICE = t('Enter the price as a whole number greater than zero.')

// Returns the request, or the message to show when something is wrong (the backend checks again anyway)
export function toSaleRequest(values: SaleFormValues): SaleRequest | string {
  if (!values.car) return t('Choose the car to sell.')
  if (!values.customer) return t('Choose the customer who is buying.')
  if (values.car.purpose === 'RENT') return t('This car is for rent only and cannot be sold.')

  const price = readPrice(values.price)
  if (price === null) return WRONG_PRICE
  // the backend uses the car's asking price when no price is sent; a car without one needs a price
  if (price === '' && (values.car.askingPrice === null || values.car.askingPrice === undefined)) {
    return t('This car has no asking price, so enter the sale price.')
  }

  const notes = values.notes.trim()
  return {
    carId: values.car.id,
    customerId: values.customer.id,
    paymentTerms: values.terms,
    salePrice: price === '' ? null : price,
    balanceDueDate: values.terms === 'INSTALLMENT' && values.dueDate ? values.dueDate : null,
    notes: notes === '' ? null : notes,
  }
}

// Editing sends the four fields the backend lets you change; the price is required here
export function toUpdateSaleRequest(values: SaleFormValues): UpdateSaleRequest | string {
  const price = readPrice(values.price)
  if (price === null || price === '') return WRONG_PRICE

  const notes = values.notes.trim()
  return {
    paymentTerms: values.terms,
    salePrice: price,
    balanceDueDate: values.terms === 'INSTALLMENT' && values.dueDate ? values.dueDate : null,
    notes: notes === '' ? null : notes,
  }
}

// The other way round: fills the form with an existing sale (for editing)
export function saleToFormValues(sale: Sale): SaleFormValues {
  return {
    car: carOfSale(sale),
    customer: customerOfSale(sale),
    terms: sale.paymentTerms,
    price: String(sale.salePrice),
    dueDate: sale.balanceDueDate ?? '',
    notes: sale.notes ?? '',
  }
}
