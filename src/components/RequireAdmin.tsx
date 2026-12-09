import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../auth/AuthContext'

export default function RequireAdmin({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  const { user } = useAuth()

  if (!user) {
    return <Navigate to="/login" replace />
  }
  if (user.role !== 'ADMIN') {
    return <main className="mx-auto max-w-3xl px-4 py-8 text-red-600">{t('admin.noAccess')}</main>
  }
  return children
}