import { apiFetch } from './client'
import type { Page, Vehicle } from './vehicles'

export function fetchSavedIds(): Promise<number[]> {
  return apiFetch<number[]>('/api/me/saved/ids')
}

export function fetchSaved(params: URLSearchParams): Promise<Page<Vehicle>> {
  return apiFetch<Page<Vehicle>>(`/api/me/saved?${params.toString()}`)
}

export function saveVehicle(id: number): Promise<void> {
  return apiFetch<void>(`/api/me/saved/${id}`, { method: 'PUT' })
}

export function unsaveVehicle(id: number): Promise<void> {
  return apiFetch<void>(`/api/me/saved/${id}`, { method: 'DELETE' })
}