import { apiFetch } from './client'

export interface SafePlace {
  id: number
  name: string
  type: string
  address: string
  department: string
  municipality: string | null
  notes: string | null
}

export function fetchPlaces(department = ''): Promise<SafePlace[]> {
  const query = department ? `?department=${encodeURIComponent(department)}` : ''
  return apiFetch<SafePlace[]>(`/api/safe-places${query}`)
}