import { apiFetch } from './client'
import type { Page, Vehicle } from './vehicles'

export function fetchMyVehicles(params: URLSearchParams): Promise<Page<Vehicle>> {
  return apiFetch<Page<Vehicle>>(`/api/me/vehicles?${params.toString()}`)
}

export function changeVehicleStatus(id: number, status: string): Promise<Vehicle> {
  return apiFetch<Vehicle>(`/api/vehicles/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}