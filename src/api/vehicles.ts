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