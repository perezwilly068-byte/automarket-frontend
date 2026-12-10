import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { adminUserAction, fetchAdminUsers, type AdminUser } from '../api/adminUsers'

const timeFormat = new Intl.DateTimeFormat('es-GT', { dateStyle: 'short' })

const buttonClass =
  'rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium hover:bg-gray-100 disabled:opacity-50'

export default function AdminUsers() {
  const { t } = useTranslation()
  const [input, setInput] = useState('')
  const [term, setTerm] = useState('')
  const [reload, setReload] = useState(0)
  const [result, setResult] = useState<{ key: string; users?: AdminUser[]; error?: boolean } | null>(null)
  const [busyId, setBusyId] = useState<number | null>(null)
  const [actionError, setActionError] = useState(false)

  const key = `${term}-${reload}`

  useEffect(() => {
    let cancelled = false
    fetchAdminUsers(term)
      .then((users) => {
        if (!cancelled) setResult({ key, users })
      })
      .catch(() => {
        if (!cancelled) setResult({ key, error: true })
      })
    return () => {
      cancelled = true
    }
  }, [key, term])

  function handleSearch(event: FormEvent) {
    event.preventDefault()
    setTerm(input.trim())
  }

  async function handle(
    user: AdminUser,
    action: 'suspend' | 'unsuspend' | 'verify' | 'unverify',
  ) {
    if (action === 'suspend' && !window.confirm(t('adminUsers.confirmSuspend'))) return

    setBusyId(user.id)
    setActionError(false)
    try {
      await adminUserAction(user.id, action)
      setReload((value) => value + 1)
    } catch {
      setActionError(true)
    } finally {
      setBusyId(null)
    }
  }

  const loading = result?.key !== key

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-3xl font-bold">{t('adminUsers.title')}</h1>

      <form onSubmit={handleSearch} className="mt-6 flex gap-2">
        <input
          type="search"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t('adminUsers.placeholder')}
          className="w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2"
        />
        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
        >
          {t('filters.apply')}
        </button>
      </form>

      {actionError && <p className="mt-4 text-sm text-red-600">{t('adminUsers.actionError')}</p>}
      {!result && <p className="mt-6">{t('adminUsers.loading')}</p>}
      {result?.error && !loading && <p className="mt-6 text-red-600">{t('adminUsers.error')}</p>}

      {result?.users && result.users.length === 0 && !loading && (
        <p className="mt-6">{t('adminUsers.empty')}</p>
      )}

      <ul className={`mt-6 space-y-3 ${loading ? 'opacity-50' : ''}`}>
        {(result?.users ?? []).map((user) => (
          <li key={user.id} className="rounded-xl border border-gray-200 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <Link to={`/vendedores/${user.id}`} className="font-semibold hover:underline">
                  {user.fullName}
                </Link>
                <p className="text-sm text-gray-500">{user.email}</p>
                <p className="text-xs text-gray-500">
                  {t('adminUsers.joined')}: {timeFormat.format(new Date(user.createdAt))}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {user.role === 'ADMIN' && (
                  <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700">
                    {t('adminUsers.admin')}
                  </span>
                )}
                {user.verified && (
                  <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700">
                    {t('detail.verified')}
                  </span>
                )}
                {user.suspended && (
                  <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">
                    {t('adminUsers.suspended')}
                  </span>
                )}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                disabled={busyId === user.id}
                onClick={() => handle(user, user.verified ? 'unverify' : 'verify')}
                className={buttonClass}
              >
                {user.verified ? t('adminUsers.unverify') : t('adminUsers.verify')}
              </button>

              {user.role !== 'ADMIN' &&
                (user.suspended ? (
                  <button
                    disabled={busyId === user.id}
                    onClick={() => handle(user, 'unsuspend')}
                    className={buttonClass}
                  >
                    {t('adminUsers.unsuspend')}
                  </button>
                ) : (
                  <button
                    disabled={busyId === user.id}
                    onClick={() => handle(user, 'suspend')}
                    className={`${buttonClass} text-red-600`}
                  >
                    {t('adminUsers.suspend')}
                  </button>
                ))}
            </div>
          </li>
        ))}
      </ul>
    </main>
  )
}