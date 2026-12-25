// Talks to the backend's /api/cars endpoints (see CarController.java).
import type { Car, CarPhoto, CarRequest, CarSearchParams, CarStatus } from '../types/car'
import type { Page } from '../types/page'
import { api } from './client'

// GET /api/cars?q=toyota&status=AVAILABLE&page=0&size=20 ...
// Every filter is optional. Errors arrive as ApiError (see client.ts).
export async function searchCars(params: CarSearchParams = {}): Promise<Page<Car>> {
  // axios already skips undefined values; we also drop empty strings,
  // so an empty search box doesn't send "?q=" to the server.
  const cleaned = Object.fromEntries(Object.entries(params).filter(([, value]) => value !== ''))

  const { data } = await api.get<Page<Car>>('/api/cars', { params: cleaned })
  return data
}

// GET /api/cars/{id}. A missing car arrives as ApiError with status 404.
export async function getCar(id: number): Promise<Car> {
  const { data } = await api.get<Car>(`/api/cars/${id}`)
  return data
}

// POST /api/cars. Returns the created car. A bad field arrives as ApiError("Brand is required"...).
export async function createCar(request: CarRequest): Promise<Car> {
  const { data } = await api.post<Car>('/api/cars', request)
  return data
}

// PUT /api/cars/{id}. Full replacement: send every field, not only the changed ones.
export async function updateCar(id: number, request: CarRequest): Promise<Car> {
  const { data } = await api.put<Car>(`/api/cars/${id}`, request)
  return data
}

// PATCH /api/cars/{id}/status. The backend only allows AVAILABLE <-> MAINTENANCE here.
export async function updateCarStatus(id: number, status: CarStatus): Promise<Car> {
  const { data } = await api.patch<Car>(`/api/cars/${id}/status`, { status })
  return data
}

// DELETE /api/cars/{id}. Fails with 409 if the car has sales, rentals or expenses.
export async function deleteCar(id: number): Promise<void> {
  await api.delete(`/api/cars/${id}`)
}

// POST /api/cars/{id}/photos as multipart form data (field name "file"). One photo per call.
// The backend accepts JPG, PNG and WEBP up to 5 MB, and at most 10 photos per car.
export async function uploadCarPhoto(carId: number, file: File): Promise<CarPhoto> {
  const form = new FormData()
  form.append('file', file)
  // No Content-Type header here: the browser adds it, with the boundary multipart needs
  const { data } = await api.post<CarPhoto>(`/api/cars/${carId}/photos`, form)
  return data
}

// DELETE /api/cars/{carId}/photos/{photoId}. The backend also renumbers the remaining photos.
export async function deleteCarPhoto(carId: number, photoId: number): Promise<void> {
  await api.delete(`/api/cars/${carId}/photos/${photoId}`)
}

// PUT /api/cars/{carId}/photos/order. Send ALL the car's photo ids in the new order
// (the first one becomes the cover). Returns the photos in their new order.
export async function reorderCarPhotos(carId: number, photoIds: number[]): Promise<CarPhoto[]> {
  const { data } = await api.put<CarPhoto[]>(`/api/cars/${carId}/photos/order`, { photoIds })
  return data
}
