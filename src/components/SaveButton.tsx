import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../auth/AuthContext'
import { useSaved } from '../saved/SavedContext'

interface Props {
  vehicleId: number
  withLabel?: boolean
  className?: string
}

export default function SaveButton({ vehicleId, withLabel = false, className = '' }: Props) {
  const { t } = useTranslation()
  const { user } = useAuth()
  const { isSaved, toggle } = useSaved()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)

  const saved = isSaved(vehicleId)

  async function handleClick() {
    if (!user) {
      navigate('/login')
      return
    }
    setBusy(true)
    try {
      await toggle(vehicleId)
    } catch {
      // The heart simply keeps its previous state if the request fails
    } finally {
      setBusy(false)
    }
  }

  if (withLabel) {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={busy}
        aria-pressed={saved}
        className={`w-full rounded-lg border border-gray-300 px-4 py-2 font-medium hover:bg-gray-100 disabled:opacity-50 ${className}`}
      >
        <span className={saved ? 'text-red-600' : ''}>{saved ? '♥' : '♡'}</span>{' '}
        {saved ? t('saved.saved') : t('saved.save')}
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      aria-pressed={saved}
      aria-label={saved ? t('saved.remove') : t('saved.add')}
      className={`rounded-full bg-white/90 px-2.5 py-1 text-xl leading-none shadow disabled:opacity-50 ${
        saved ? 'text-red-600' : 'text-gray-700'
      } ${className}`}
    >
      {saved ? '♥' : '♡'}
    </button>
  )
}