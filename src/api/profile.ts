import { apiFetch } from './client'

export interface MyProfile {
  id: number
  fullName: string
  phone: string
  department: string | null
  municipality: string | null
  bio: string | null
  verified: boolean
}

export interface ProfileInput {
  fullName: string
  phone: string
  department?: string
  municipality?: string
  bio?: string
}

export function fetchMyProfile(): Promise<MyProfile> {
  return apiFetch<MyProfile>('/api/me/profile')
}

export function updateMyProfile(data: ProfileInput): Promise<unknown> {
  return apiFetch<unknown>('/api/me/profile', {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}