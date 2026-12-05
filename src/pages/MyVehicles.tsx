import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { changeVehicleStatus, fetchMyVehicles } from '../api/myVehicles'
import type { Vehicle } from '../api/vehicles'
import { formatPrice } from '../utils/format'

const FILTERS = ['', 'ACTIVE', 'RESERVED', 'SOLD']

const badgeClass: Record<string, string> = {
  ACTIVE: 'bg-green-100 text-green-700',
  RESERVED: 'bg-yellow-100 text-yellow-800',
  SOLD: 'bg-gray-200 text-gray-700',
}

const actionClass =
  'rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium hover:bg-gray-100 disabled:opacity-50'

interface Result {
  key: string
  vehicles?: Vehicle[]
  error?: boolean
}

export default function MyVehicles() {
  const { t } = useTranslation()
  const [filter, setFilter] = useState('')
  const [reload, setReload] = useState(0)
  const [result, setResult] = useState<Result | null>(null)
  const [busyId, setBusyId] = useState<number | null>(null)
  const [actionError, setActionError] = useState(false)

  const key = `${filter}-${reload}`

  useEffect(() => {
    let cancelled = false
    const params = new URLSearchParams({ size: '50' })
    if (filter) params.set('status', filter)

    fetchMyVehicles(params)
      .then((page) => {
        if (!cancelled) setResult({ key, vehicles: page.content })
      })
      .catch(() => {
        if (!cancelled) setResult({ key, error: true })
      })
    return () => {
      cancelled = true
    }
  }, [key, filter])

  async function handleStatus(vehicle: Vehicle, status: string, confirmKey?: string) {
    if (confirmKey && !window.confirm(t(confirmKey))) return

    setBusyId(vehicle.id)
    setActionError(false)
    try {
      await changeVehicleStatus(vehicle.id, status)
      setReload((value) => value + 1)
    } catch {
      setActionError(true)
    } finally {
      setBusyId(null)
    }
  }

  const loading = result?.key !== key
  const vehicles = result?.vehicles ?? []

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">{t('mine.title')}</h1>
        <Link
          to="/vender"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          {t('nav.sell')}
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((value) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium ${
              filter === value
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-gray-300 hover:bg-gray-100'
            }`}
          >
            {t(`mine.filters.${value || 'ALL'}`)}
          </button>
        ))}
      </div>

      {actionError && <p className="mt-4 text-sm text-red-600">{t('mine.actionError')}</p>}
      {result?.error && !loading && <p className="mt-6 text-red-600">{t('mine.error')}</p>}
      {!result && <p className="mt-6">{t('mine.loading')}</p>}

      {result && !result.error && vehicles.length === 0 && !loading && (
        <p className="mt-6">{filter ? t('mine.emptyFiltered') : t('mine.empty')}</p>
      )}

      <ul className={`mt-6 space-y-4 ${loading ? 'opacity-50' : ''}`}>
        {vehicles.map((vehicle) => {
          const title = `${vehicle.brand} ${vehicle.model} ${vehicle.year}`
          const busy = busyId === vehicle.id

          return (
            <li
              key={vehicle.id}
              className="flex flex-col gap-4 rounded-xl border border-gray-200 p-4 sm:flex-row sm:items-center"
            >
              <Link to={`/autos/${vehicle.id}`} className="shrink-0">
                {vehicle.photos[0] ? (
                  <img
                    src={vehicle.photos[0].url}
                    alt={title}
                    className="h-28 w-full rounded-lg object-cover sm:w-40"
                  />
                ) : (
                  <div className="flex h-28 w-full items-center justify-center rounded-lg bg-gray-100 text-sm text-gray-400 sm:w-40">
                    {t('vehicle.noPhoto')}
                  </div>
                )}
              </Link>

              <div className="min-w-0 flex-1">
                <Link to={`/autos/${vehicle.id}`} className="text-lg font-semibold hover:underline">
                  {title}
                </Link>
                <p className="font-bold text-blue-600">
                  {formatPrice(vehicle.price, vehicle.currency)}
                </p>
                <span
                  className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
                    badgeClass[vehicle.status] ?? ''
                  }`}
                >
                  {t(`mine.status.${vehicle.status}`)}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                                {vehicle.status !== 'SOLD' && (
                  <Link to={`/mis-autos/${vehicle.id}/editar`} className={actionClass}>
                    {t('mine.edit')}
                  </Link>
                )}
                {vehicle.status === 'ACTIVE' && (
                  <button
                    disabled={busy}
                    onClick={() => handleStatus(vehicle, 'RESERVED')}
                    className={actionClass}
                  >
                    {t('mine.reserve')}
                  </button>
                )}
                {vehicle.status === 'RESERVED' && (
                  <button
                    disabled={busy}
                    onClick={() => handleStatus(vehicle, 'ACTIVE')}
                    className={actionClass}
                  >
                    {t('mine.makeAvailable')}
                  </button>
                )}
                {vehicle.status !== 'SOLD' && (
                  <button
                    disabled={busy}
                    onClick={() => handleStatus(vehicle, 'SOLD', 'mine.confirmSold')}
                    className={actionClass}
                  >
                    {t('mine.markSold')}
                  </button>
                )}
                <button
                  disabled={busy}
                  onClick={() => handleStatus(vehicle, 'REMOVED', 'mine.confirmRemove')}
                  className={`${actionClass} text-red-600`}
                >
                  {t('mine.remove')}
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    </main>
  )
}