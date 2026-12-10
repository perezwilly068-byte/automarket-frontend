import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../auth/AuthContext'
import MessagesLink from './MessagesLink'

const linkClass = 'font-medium text-blue-600 hover:underline'

function NavItems({ showMessages, emailClass }: { showMessages: boolean; emailClass: string }) {
  const { t } = useTranslation()
  const { user, logout } = useAuth()

  if (!user) {
    return (
      <>
        <Link to="/vender" className={linkClass}>
          {t('nav.sell')}
        </Link>
        <Link to="/login" className={linkClass}>
          {t('nav.login')}
        </Link>
        <Link
          to="/registro"
          className="rounded-lg bg-blue-600 px-3 py-1.5 text-center font-semibold text-white hover:bg-blue-700"
        >
          {t('nav.register')}
        </Link>
      </>
    )
  }

  return (
    <>
      <Link to="/vender" className={linkClass}>
        {t('nav.sell')}
      </Link>
      {showMessages && <MessagesLink />}
      <Link to="/guardados" className={linkClass}>
        {t('nav.saved')}
      </Link>
      <Link to="/mis-autos" className={linkClass}>
        {t('nav.mine')}
      </Link>
      <Link to="/perfil" className={linkClass}>
        {t('nav.profile')}
      </Link>
      {user.role === 'ADMIN' && (
        <>
          <Link to="/admin/reportes" className={linkClass}>
            {t('nav.adminReports')}
          </Link>
          <Link to="/admin/usuarios" className={linkClass}>
            {t('nav.adminUsers')}
          </Link>
        </>
      )}
      <span className={emailClass}>{user.email}</span>
      <button onClick={logout} className={`${linkClass} text-left`}>
        {t('nav.logout')}
      </button>
    </>
  )
}

export default function Header() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const { pathname } = useLocation()

  // The menu counts as open only on the page where it was opened, so it closes by itself when you navigate
  const [openAt, setOpenAt] = useState<string | null>(null)
  const open = openAt === pathname

  return (
    <header className="sticky top-0 z-20 border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold text-blue-600">
          <img src="/favicon.svg" alt="" className="h-7 w-7" />
          {t('app.name')}
        </Link>

        <nav className="hidden items-center gap-4 text-sm lg:flex">
          <NavItems showMessages emailClass="hidden text-gray-600 xl:inline" />
        </nav>

        <div className="flex items-center gap-3 text-sm lg:hidden">
          {user && <MessagesLink />}
          <button
            type="button"
            aria-label={t('nav.menu')}
            aria-expanded={open}
            onClick={() => setOpenAt(open ? null : pathname)}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-lg leading-none"
          >
            {open ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {open && (
        <nav className="flex flex-col gap-3 border-t border-gray-200 px-4 py-4 text-base lg:hidden">
          <NavItems showMessages={false} emailClass="break-all text-sm text-gray-500" />
        </nav>
      )}
    </header>
  )
}