import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ApiError } from '../api/client'
import { REPORT_REASONS, reportVehicle } from '../api/reports'
import { useAuth } from '../auth/AuthContext'

type Status = 'idle' | 'sending' | 'done' | 'duplicate' | 'error'

export default function ReportButton({ vehicleId }: { vehicleId: number }) {
  const { t } = useTranslation()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('SCAM')
  const [details, setDetails] = useState('')
  const [status, setStatus] = useState<Status>('idle')

  function handleOpen() {
    if (!user) {
      navigate('/login')
      return
    }
    setOpen((value) => !value)
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setStatus('sending')
    try {
      await reportVehicle(vehicleId, reason, details)
      setStatus('done')
    } catch (err) {
      setStatus(err instanceof ApiError && err.status === 409 ? 'duplicate' : 'error')
    }
  }

  if (status === 'done') {
    return <p className="text-sm text-green-600">{t('report.thanks')}</p>
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleOpen}
        className="text-sm text-gray-500 hover:underline"
      >
        {t('report.open')}
      </button>

      {open && (
        <form onSubmit={handleSubmit} className="mt-2 space-y-2 rounded-xl border border-gray-200 p-3">
          <label className="block">
            <span className="text-sm font-medium">{t('report.reason')}</span>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2"
            >
              {REPORT_REASONS.map((value) => (
                <option key={value} value={value}>
                  {t(`report.reasons.${value}`)}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-sm font-medium">{t('report.details')}</span>
            <textarea
              rows={3}
              maxLength={500}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2"
            />
          </label>

          {status === 'duplicate' && (
            <p className="text-sm text-red-600">{t('report.duplicate')}</p>
          )}
          {status === 'error' && <p className="text-sm text-red-600">{t('report.error')}</p>}

          <button
            type="submit"
            disabled={status === 'sending'}
            className="w-full rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {status === 'sending' ? t('report.sending') : t('report.submit')}
          </button>
        </form>
      )}
    </div>
  )
}