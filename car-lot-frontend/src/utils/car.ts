// Small helpers that turn raw car data into text for the screen.
import { API_URL } from '../api/client'
import type { Car } from '../types/car'
import type { PickedCar } from '../types/expense'
import { num } from '../i18n/format'
import { t } from '../i18n'

// "AUTOMATIC" -> "Automatic"
export function label(value: string): string {
  return t(value.charAt(0) + value.slice(1).toLowerCase())
}

// Photo urls from the backend are relative ("/uploads/a.jpg"): add the server address.
export function photoUrl(url: string): string {
  return `${API_URL}${url}`
}

// The cover is the first photo. Returns null when the car has no photos.
export function coverUrl(car: Car): string | null {
  return car.photos.length > 0 ? photoUrl(car.photos[0].url) : null
}

function money(amount: number): string {
  return `${num(amount)} ${t('MRU')}`
}

// Price text depends on what the car is for: sale, rent, or both.
export function priceLines(car: Car): string[] {
  const sale = car.askingPrice !== null ? money(car.askingPrice) : null
  const rent = car.dailyRate !== null ? `${money(car.dailyRate)} / ${t('day')}` : null

  const lines: string[] = []
  if (car.purpose !== 'RENT') lines.push(sale ?? t('Price on request'))
  if (car.purpose !== 'SALE') lines.push(rent ?? t('Rate on request'))
  return lines
}

// "2019 · 85,000 km · Automatic · Diesel", skipping what is unknown.
export function specsLine(car: Car): string {
  return [
    car.year,
    car.mileageKm !== null ? `${num(car.mileageKm)} ${t('km')}` : null,
    car.transmission ? label(car.transmission) : null,
    car.fuelType ? label(car.fuelType) : null,
  ]
    .filter((part) => part !== null)
    .join(' · ')
}

// Like priceLines, but split so the screen can show the number big and the unit small.
// Example: [{ value: '680,000', unit: 'MRU' }, { value: '2,200', unit: 'MRU / day' }]
export function priceParts(car: Car): { value: string; unit: string }[] {
  const parts: { value: string; unit: string }[] = []
  if (car.purpose !== 'RENT') {
    parts.push(
      car.askingPrice !== null
        ? { value: num(car.askingPrice), unit: t('MRU') }
        : { value: t('On request'), unit: '' },
    )
  }
  if (car.purpose !== 'SALE') {
    parts.push(
      car.dailyRate !== null
        ? { value: num(car.dailyRate), unit: t('MRU / day') }
        : { value: t('On request'), unit: '' },
    )
  }
  return parts
}

// "42,000 km", or null when unknown
export function kmText(car: Car): string | null {
  return car.mileageKm !== null ? `${num(car.mileageKm)} ${t('km')}` : null
}

// The car in the short form the pickers and the expense and sale forms use
export function toPickedCar(car: Car): PickedCar {
  return { id: car.id, name: `${car.brand} ${car.model}`, plate: car.plateNumber, year: car.year, askingPrice: car.askingPrice, dailyRate: car.dailyRate, mileageKm: car.mileageKm, purpose: car.purpose }
}
