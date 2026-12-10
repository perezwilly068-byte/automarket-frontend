import { apiFetch } from './client'

export interface AdminUser {
  id: number
  email: string
  fullName: string
  role: string
  suspended: boolean
  verified: boolean
  createdAt: string
}

export function fetchAdminUsers(query: string): Promise<AdminUser[]> {
  const params = query ? `?q=${encodeURIComponent(query)}` : ''
  return apiFetch<AdminUser[]>(`/api/admin/users${params}`)
}

export function adminUserAction(
  id: number,
  action: 'suspend' | 'unsuspend' | 'verify' | 'unverify',
): Promise<void> {
  return apiFetch<void>(`/api/admin/users/${id}/${action}`, { method: 'POST' })
}