// The rental forms keep numbers as text (that is what <input> gives us) and times as "2026-11-23T14:30".
// This file converts between that and what the API expects, and checks the rules the backend checks.
import type { PickedCar } from '../types/expense'
import type { Rental, RentalRequest, ReturnRentalRequest, UpdateRentalRequest } from '../types/rental'
import type { PickedCustomer } from '../types/sale'
import { num } from '../i18n/format'
import { t } from '../i18n'

const pad = (n: number) => String(n).padStart(2, '0')

// A moment as "2026-11-23T14:30" (local time, to the minute): the value of a DateTimeField
export function toLocalInput(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

// "2026-11-23T14:05:11.123" (from the server) -> "2026-11-23T14:05"
export const serverToInput = (value: string) => value.slice(0, 16)

// "2026-11-23T14:30" -> "2026-11-23T14:30:00"
const toServer = (value: string) => `${value}:00`

export const nowInput = () => toLocalInput(new Date())

// A whole number from a box: '' = nothing typed, a number, or null when the text is not a whole number from `min`
function readInt(text: string, min: number): number | '' | null {
  if (text.trim() === '') return ''
  const n = Number(text)
  return Number.isInteger(n) && n >= min ? n : null
}

// ---------------------------------------------------------------- open a rental

export interface RentalFormValues {
  car: PickedCar | null
  customer: PickedCustomer | null
  startAt: string
  expectedReturnAt: string
  dailyRate: string
  startMileage: string
  startFuel: string
  notes: string
}

export function emptyRentalForm(car: PickedCar | null = null, customer: PickedCustomer | null = null): RentalFormValues {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  return { car, customer, startAt: nowInput(), expectedReturnAt: toLocalInput(tomorrow), dailyRate: '', startMileage: '', startFuel: '', notes: '' }
}

// Returns the request, or the message to show when something is wrong
export function toRentalRequest(values: RentalFormValues): RentalRequest | string {
  const { car, customer } = values
  if (!car) return t('Choose the car to rent.')
  if (!customer) return t('Choose the customer who rents it.')
  if (car.purpose === 'SALE') return t('This car is for sale only and cannot be rented.')
  if (!values.startAt) return t('Choose when the rental starts.')
  if (values.startAt > nowInput()) return t('The start time cannot be in the future.')
  if (!values.expectedReturnAt) return t('Choose when the car should come back.')
  if (values.expectedReturnAt <= values.startAt) return t('The car must come back after the rental starts.')

  const rate = readInt(values.dailyRate, 1)
  if (rate === null || rate === 0) return t('Enter the daily rate as a whole number greater than zero.')
  if (rate === '' && (car.dailyRate === null || car.dailyRate === undefined)) return 'This car has no daily rate, so enter one.'

  const mileage = readInt(values.startMileage, 0)
  if (mileage === null) return t('Enter the mileage as a whole number.')
  if (mileage === '' && (car.mileageKm === null || car.mileageKm === undefined)) return 'This car has no mileage, so enter the start mileage.'

  const fuel = readInt(values.startFuel, 0)
  if (fuel === null || (fuel !== '' && fuel > 100)) return 'Fuel must be a number between 0 and 100.'

  const notes = values.notes.trim()
  return {
    carId: car.id,
    customerId: customer.id,
    startAt: toServer(values.startAt),
    expectedReturnAt: toServer(values.expectedReturnAt),
    dailyRate: rate === '' ? null : rate,
    startMileageKm: mileage === '' ? null : mileage,
    startFuelPercent: fuel === '' ? null : fuel,
    notes: notes === '' ? null : notes,
  }
}

// ---------------------------------------------------------------- edit an active rental

export interface EditRentalValues {
  expectedReturnAt: string
  notes: string
}

export function rentalToEditValues(rental: Rental): EditRentalValues {
  return { expectedReturnAt: serverToInput(rental.expectedReturnAt), notes: rental.notes ?? '' }
}

export function toUpdateRentalRequest(values: EditRentalValues, rental: Rental): UpdateRentalRequest | string {
  if (!values.expectedReturnAt) return t('Choose when the car should come back.')
  if (values.expectedReturnAt <= serverToInput(rental.startAt)) return t('The car must come back after the rental started.')
  const notes = values.notes.trim()
  return { expectedReturnAt: toServer(values.expectedReturnAt), notes: notes === '' ? null : notes }
}

// ---------------------------------------------------------------- the car comes back

export interface ReturnValues {
  returnedAt: string
  endMileage: string
  endFuel: string
  damageNotes: string
  damageAmount: string
  fuelCharge: string
}

export function emptyReturnForm(): ReturnValues {
  return { returnedAt: nowInput(), endMileage: '', endFuel: '', damageNotes: '', damageAmount: '', fuelCharge: '' }
}

export function toReturnRequest(values: ReturnValues, rental: Rental): ReturnRentalRequest | string {
  if (!values.returnedAt) return t('Choose when the car came back.')
  if (values.returnedAt > nowInput()) return t('The return time cannot be in the future.')
  if (values.returnedAt < serverToInput(rental.startAt)) return t('The return time cannot be before the rental started.')

  const mileage = readInt(values.endMileage, 0)
  if (mileage === '' || mileage === null) return 'Enter the mileage shown on the car now, as a whole number.'
  if (mileage < rental.startMileageKm) return t('The end mileage cannot be lower than the start mileage: {{km}} km.', { km: num(rental.startMileageKm) })

  const fuel = readInt(values.endFuel, 0)
  if (fuel === null || (fuel !== '' && fuel > 100)) return 'Fuel must be a number between 0 and 100.'

  const damage = readInt(values.damageAmount, 0)
  if (damage === null) return t('Enter the damage amount as a whole number.')
  const fuelCharge = readInt(values.fuelCharge, 0)
  if (fuelCharge === null) return t('Enter the fuel charge as a whole number.')

  const notes = values.damageNotes.trim()
  return {
    returnedAt: toServer(values.returnedAt),
    endMileageKm: mileage,
    endFuelPercent: fuel === '' ? null : fuel,
    damageNotes: notes === '' ? null : notes,
    damageAmount: damage === '' ? null : damage,
    fuelCharge: fuelCharge === '' ? null : fuelCharge,
  }
}
