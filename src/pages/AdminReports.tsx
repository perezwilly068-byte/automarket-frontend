import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { fetchAdminReports, resolveReport, type AdminReport } from '../api/reports'

const timeFormat = new Intl.DateTimeFormat('es-GT', { dateStyle: 'short', timeStyle: 'short' })

const buttonClass =
  'rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium hover:bg-gray-100 disabled:opacity-50'

export default function AdminReports() {
  const { t } = useTranslation()
  const [reload, setReload] = useState(0)
  const [result, setResult] = useState<{ key: number; reports?: AdminReport[]; error?: boolean } | null>(null)
  const [busyId, setBusyId] = useState<number | null>(null)
  const [actionError, setActionError] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetchAdminReports()
      .then((reports) => {
        if (!cancelled) setResult({ key: reload, reports })
      })
      .catch(() => {
        if (!cancelled) setResult({ key: reload, error: true })
      })
    return () => {
      cancelled = true
    }
  }, [reload])

  async function handle(report: AdminReport, action: 'DISMISS' | 'REMOVE_VEHICLE') {
    if (action === 'REMOVE_VEHICLE' && !window.confirm(t('admin.confirmRemove'))) return

    setBusyId(report.id)
    setActionError(false)
    try {
      await resolveReport(report.id, action)
      setReload((value) => value + 1)
    } catch {
      setActionError(true)
    } finally {
      setBusyId(null)
    }
  }

  if (!result) {
    return <main className="mx-auto max-w-4xl px-4 py-8">{t('admin.loading')}</main>
  }
  if (result.error || !result.reports) {
    return <main className="mx-auto max-w-4xl px-4 py-8 text-red-600">{t('admin.error')}</main>
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-3xl font-bold">{t('admin.title')}</h1>
      {actionError && <p className="mt-4 text-sm text-red-600">{t('admin.actionError')}</p>}

      {result.reports.length === 0 ? (
        <p className="mt-6">{t('admin.empty')}</p>
      ) : (
        <ul className="mt-6 space-y-4">
          {result.reports.map((report) => (
            <li key={report.id} className="rounded-xl border border-gray-200 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <Link
                    to={`/autos/${report.vehicleId}`}
                    className="text-lg font-semibold text-blue-600 hover:underline"
                  >
                    {report.vehicleTitle}
                  </Link>
                  <p className="text-sm text-gray-500">
                    {t('admin.seller')}:{' '}
                    <Link to={`/vendedores/${report.sellerId}`} className="hover:underline">
                      {report.sellerName}
                    </Link>
                  </p>
                </div>
                <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
                  {t(`report.reasons.${report.reason}`)}
                </span>
              </div>

              {report.details && <p className="mt-3 whitespace-pre-line text-sm">{report.details}</p>}

              <p className="mt-3 text-xs text-gray-500">
                {t('admin.reportedBy')}: {report.reporterName} ·{' '}
                {timeFormat.format(new Date(report.createdAt))}
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  disabled={busyId === report.id}
                  onClick={() => handle(report, 'DISMISS')}
                  className={buttonClass}
                >
                  {t('admin.dismiss')}
                </button>
                <button
                  disabled={busyId === report.id}
                  onClick={() => handle(report, 'REMOVE_VEHICLE')}
                  className={`${buttonClass} text-red-600`}
                >
                  {t('admin.removeVehicle')}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}