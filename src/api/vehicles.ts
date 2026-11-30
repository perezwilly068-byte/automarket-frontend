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

export async function fetchVehicles(): Promise<Page<Vehicle>> {
  const response = await fetch('/api/vehicles')
  if (!response.ok) {
    throw new Error('Request failed')
  }
  return response.json()
}