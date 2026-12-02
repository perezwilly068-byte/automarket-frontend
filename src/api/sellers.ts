import { apiFetch } from './client'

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