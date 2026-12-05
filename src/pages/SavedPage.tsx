import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { fetchSaved } from '../api/saved'
import type { Vehicle } from '../api/vehicles'
import VehicleCard from '../components/VehicleCard'
import { useSaved } from '../saved/SavedContext'

export default function SavedPage() {
  const { t } = useTranslation()
  const { isSaved, ready } = useSaved()
  const [result, setResult] = useState<{ vehicles?: Vehicle[]; error?: boolean } | null>(null)

  useEffect(() => {
    let cancelled = false
    fetchSaved(new URLSearchParams({ size: '50' }))
      .then((page) => {
        if (!cancelled) setResult({ vehicles: page.content })
      })
      .catch(() => {
        if (!cancelled) setResult({ error: true })
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (!result || !ready) {
    return <main className="mx-auto max-w-6xl px-4 py-8">{t('saved.loading')}</main>
  }
  if (result.error) {
    return <main className="mx-auto max-w-6xl px-4 py-8 text-red-600">{t('saved.error')}</main>
  }

  // Cars you un-save on this page disappear right away
  const vehicles = (result.vehicles ?? []).filter((vehicle) => isSaved(vehicle.id))

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-bold">{t('saved.title')}</h1>

      {vehicles.length === 0 ? (
        <div className="mt-6">
          <p>{t('saved.empty')}</p>
          <p className="text-sm text-gray-600">{t('saved.emptyHint')}</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((vehicle) => (
            <VehicleCard key={vehicle.id} vehicle={vehicle} />
          ))}
        </div>
      )}
    </main>
  )
}