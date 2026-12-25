// TypeScript shapes of the car data. They mirror the backend DTOs and enums.
// (CarResponse.java, CarRequest.java, CarPhotoResponse.java, PageResponse.java...)

export type CarStatus = 'AVAILABLE' | 'RESERVED' | 'RENTED' | 'MAINTENANCE' | 'SOLD'
export type CarPurpose = 'SALE' | 'RENT' | 'BOTH'
export type FuelType = 'PETROL' | 'DIESEL' | 'HYBRID' | 'ELECTRIC'
export type Transmission = 'MANUAL' | 'AUTOMATIC'

export interface CarPhoto {
  id: number
  url: string // relative, e.g. "/uploads/abc.jpg"
  sortOrder: number
}

// What the API returns for a car. Fields the backend allows to be empty are "| null".
export interface Car {
  id: number
  brand: string
  model: string
  year: number | null
  color: string | null
  plateNumber: string | null
  vin: string | null
  fuelType: FuelType | null
  transmission: Transmission | null
  mileageKm: number | null
  purpose: CarPurpose
  status: CarStatus
  purchasePrice: number | null // TODO backend: planned to be owner-only
  askingPrice: number | null
  dailyRate: number | null
  arrivedAt: string | null // "2026-11-23"
  notes: string | null
  createdAt: string
  photos: CarPhoto[] // ordered; the first one is the cover
}

// What we send to create or update a car. Status is not here: it has its own endpoint.
export interface CarRequest {
  brand: string
  model: string
  purpose: CarPurpose
  year?: number | null
  color?: string | null
  plateNumber?: string | null
  vin?: string | null
  fuelType?: FuelType | null
  transmission?: Transmission | null
  mileageKm?: number | null
  purchasePrice?: number | null
  askingPrice?: number | null
  dailyRate?: number | null
  arrivedAt?: string | null
  notes?: string | null
}

// Search filters (CarSearchCriteria.java + paging/sorting params). All optional.
export interface CarSearchParams {
  q?: string // one box: brand, model or plate number
  brand?: string
  model?: string
  status?: CarStatus
  purpose?: CarPurpose
  yearFrom?: number
  yearTo?: number
  priceFrom?: number
  priceTo?: number
  page?: number // zero-based
  size?: number
  sortBy?: string
  direction?: 'ASC' | 'DESC'
}

// One page of results (PageResponse.java)
export interface Page<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

// What the user picked in the filter bar. '' means "no filter".
export interface CarFiltersValue {
  q: string
  status: CarStatus | ''
  purpose: CarPurpose | ''
  sort: string // "sortBy:direction", e.g. "askingPrice:ASC"
}

// What the car page hands to the edit window that opens on top of it (see App.tsx, route cars/:id/edit)
export interface CarOutlet {
  car: Car
  replace: (car: Car) => void
}
