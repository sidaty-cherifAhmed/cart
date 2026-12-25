// The car form keeps every field as text (that is what <input> gives us).
// This file converts between that text and what the API expects (CarRequest).
import type { Car, CarPurpose, CarRequest, FuelType, Transmission } from '../types/car'

export interface CarFormValues {
  brand: string
  model: string
  year: string
  mileageKm: string
  color: string
  fuelType: FuelType | '' // '' = not specified
  transmission: Transmission | ''
  plateNumber: string
  vin: string
  arrivedAt: string // "2026-11-23", the format of <input type="date">
  purpose: CarPurpose
  askingPrice: string // only used when the car is for sale
  dailyRate: string // only used when the car is for rent
  purchasePrice: string
  notes: string
}

export const EMPTY_CAR_FORM: CarFormValues = {
  brand: '',
  model: '',
  year: '',
  mileageKm: '',
  color: '',
  fuelType: '',
  transmission: '',
  plateNumber: '',
  vin: '',
  arrivedAt: '',
  purpose: 'SALE',
  askingPrice: '',
  dailyRate: '',
  purchasePrice: '',
  notes: '',
}

// "" -> null (field left empty), "85000" -> 85000
function toNumber(text: string): number | null {
  const trimmed = text.trim()
  return trimmed === '' ? null : Number(trimmed)
}

// "  " -> null, " red " -> "red"
function toText(text: string): string | null {
  const trimmed = text.trim()
  return trimmed === '' ? null : trimmed
}

export function toCarRequest(values: CarFormValues): CarRequest {
  return {
    brand: values.brand.trim(),
    model: values.model.trim(),
    year: toNumber(values.year),
    mileageKm: toNumber(values.mileageKm),
    color: toText(values.color),
    fuelType: values.fuelType || null,
    transmission: values.transmission || null,
    plateNumber: toText(values.plateNumber),
    vin: toText(values.vin),
    arrivedAt: values.arrivedAt || null,
    purpose: values.purpose,
    // A price that doesn't apply to the chosen purpose is not sent, even if typed before switching
    askingPrice: values.purpose === 'RENT' ? null : toNumber(values.askingPrice),
    dailyRate: values.purpose === 'SALE' ? null : toNumber(values.dailyRate),
    purchasePrice: toNumber(values.purchasePrice),
    notes: toText(values.notes),
  }
}

// The other way round: fills the form with an existing car (for editing)
export function carToFormValues(car: Car): CarFormValues {
  return {
    brand: car.brand,
    model: car.model,
    year: String(car.year ?? ''),
    mileageKm: String(car.mileageKm ?? ''),
    color: car.color ?? '',
    fuelType: car.fuelType ?? '',
    transmission: car.transmission ?? '',
    plateNumber: car.plateNumber ?? '',
    vin: car.vin ?? '',
    arrivedAt: car.arrivedAt ?? '',
    purpose: car.purpose,
    askingPrice: String(car.askingPrice ?? ''),
    dailyRate: String(car.dailyRate ?? ''),
    purchasePrice: String(car.purchasePrice ?? ''),
    notes: car.notes ?? '',
  }
}
