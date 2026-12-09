import { apiFetch } from './client'

export interface AdminReport {
  id: number
  vehicleId: number
  vehicleTitle: string
  vehicleStatus: string
  sellerId: number
  sellerName: string
  reporterName: string
  reason: string
  details: string | null
  status: string
  createdAt: string
}

export const REPORT_REASONS = ['SCAM', 'FAKE_LISTING', 'WRONG_INFO', 'INAPPROPRIATE', 'OTHER']

export function reportVehicle(vehicleId: number, reason: string, details: string): Promise<void> {
  return apiFetch<void>(`/api/vehicles/${vehicleId}/reports`, {
    method: 'POST',
    body: JSON.stringify({ reason, details: details.trim() || undefined }),
  })
}

export function fetchAdminReports(): Promise<AdminReport[]> {
  return apiFetch<AdminReport[]>('/api/admin/reports')
}

export function resolveReport(id: number, action: 'DISMISS' | 'REMOVE_VEHICLE'): Promise<void> {
  return apiFetch<void>(`/api/admin/reports/${id}/resolve`, {
    method: 'POST',
    body: JSON.stringify({ action }),
  })
}