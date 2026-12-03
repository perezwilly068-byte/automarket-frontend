import { apiFetch } from './client'
import type { Page, Vehicle } from './vehicles'

export interface SellerProfile {
  id: number
  fullName: string
  department: string | null
  municipality: string | null
  bio: string | null
  verified: boolean
  memberSince: string
  activeVehicles: number
  soldVehicles: number
}

export function fetchSeller(id: number): Promise<SellerProfile> {
  return apiFetch<SellerProfile>(`/api/sellers/${id}`)
}

export function fetchSellerVehicles(id: number, status: 'ACTIVE' | 'SOLD'): Promise<Page<Vehicle>> {
  return apiFetch<Page<Vehicle>>(`/api/sellers/${id}/vehicles?status=${status}&size=24`)
}