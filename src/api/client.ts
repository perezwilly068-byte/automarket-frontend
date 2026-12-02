export const TOKEN_KEY = 'automarket_token'

export interface TokenData {
  id: string
  email: string
  role: string
  exp: number
}

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export function decodeToken(token: string): TokenData | null {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const payload = JSON.parse(atob(base64))
    return { id: payload.sub, email: payload.email, role: payload.role, exp: payload.exp }
  } catch {
    return null
  }
}

// Returns the saved token only if it exists and has not expired
export function getValidToken(): string | null {
  const token = localStorage.getItem(TOKEN_KEY)
  if (!token) return null

  const data = decodeToken(token)
  if (!data || data.exp * 1000 < Date.now()) {
    localStorage.removeItem(TOKEN_KEY)
    return null
  }
  return token
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers)

  const token = getValidToken()
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }
  // Only JSON bodies get a Content-Type. File uploads (FormData) set their own.
  if (typeof options.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(path, { ...options, headers })

  if (!response.ok) {
    throw new ApiError(response.status, response.statusText)
  }
  if (response.status === 204) {
    return undefined as T
  }
  return response.json()
}