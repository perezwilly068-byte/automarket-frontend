import { apiFetch } from './client'

export interface Photo {
  id: number
  url: string
}

export interface Vehicle {
  id: number
  sellerId: number
  brand: string
  model: string
  year: number
  mileageKm: number
  price: number
  currency: string
  fuelType: string
  transmission: string
  condition: string
  description: string | null
  department: string | null
  municipality: string | null
  status: string
  createdAt: string
  photos: Photo[]
}

export interface Page<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface VehicleInput {
  brand: string
  model: string
  year: number
  mileageKm: number
  price: number
  currency: string
  fuelType: string
  transmission: string
  condition: string
  department: string
  municipality?: string
  description?: string
}

export function fetchVehicles(params: URLSearchParams): Promise<Page<Vehicle>> {
  const query = new URLSearchParams(params)

  // Price filters only make sense inside one currency
  if (query.has('minPrice') || query.has('maxPrice')) {
    query.set('currency', 'GTQ')
  }

  return apiFetch<Page<Vehicle>>(`/api/vehicles?${query.toString()}`)
}

export function fetchVehicle(id: string): Promise<Vehicle> {
  return apiFetch<Vehicle>(`/api/vehicles/${id}`)
}

export function createVehicle(data: VehicleInput): Promise<Vehicle> {
  return apiFetch<Vehicle>('/api/vehicles', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function updateVehicle(id: number, data: VehicleInput): Promise<Vehicle> {
  return apiFetch<Vehicle>(`/api/vehicles/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export function uploadPhoto(vehicleId: number, file: File): Promise<Photo> {
  const formData = new FormData()
  formData.append('file', file)
  return apiFetch<Photo>(`/api/vehicles/${vehicleId}/photos`, {
    method: 'POST',
    body: formData,
  })
}

export function deletePhoto(vehicleId: number, photoId: number): Promise<void> {
  return apiFetch<void>(`/api/vehicles/${vehicleId}/photos/${photoId}`, {
    method: 'DELETE',
  })
}