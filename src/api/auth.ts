import { apiFetch } from './client'

export interface RegisterData {
  email: string
  password: string
  fullName: string
  phone: string
}

export function login(email: string, password: string) {
  return apiFetch<{ token: string; tokenType: string }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export function register(data: RegisterData) {
  return apiFetch<{ id: number; email: string }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}