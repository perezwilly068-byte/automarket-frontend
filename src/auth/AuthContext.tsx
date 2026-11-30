import { createContext, useContext, useState, type ReactNode } from 'react'
import * as authApi from '../api/auth'
import { TOKEN_KEY, decodeToken, getValidToken } from '../api/client'

interface AuthUser {
  id: string
  email: string
  role: string
}

interface AuthContextValue {
  user: AuthUser | null
  login: (email: string, password: string) => Promise<void>
  register: (data: authApi.RegisterData) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function userFromStorage(): AuthUser | null {
  const token = getValidToken()
  const data = token ? decodeToken(token) : null
  return data ? { id: data.id, email: data.email, role: data.role } : null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(userFromStorage)

  async function login(email: string, password: string) {
    const { token } = await authApi.login(email, password)
    localStorage.setItem(TOKEN_KEY, token)
    setUser(userFromStorage())
  }

  async function register(data: authApi.RegisterData) {
    await authApi.register(data)
    await login(data.email, data.password)
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return context
}