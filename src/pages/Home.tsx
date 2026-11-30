import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { fetchVehicles, type Vehicle } from '../api/vehicles'
import VehicleCard from '../components/VehicleCard'

export default function Home() {
  const { t } = useTranslation()
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    fetchVehicles()
      .then((page) => setVehicles(page.content))
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [])

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-bold">{t('home.title')}</h1>
      <p className="mt-2 text-gray-600">{t('home.subtitle')}</p>

      {loading && <p className="mt-8">{t('home.loading')}</p>}
      {error && <p className="mt-8 text-red-600">{t('home.error')}</p>}
      {!loading && !error && vehicles.length === 0 && (
        <p className="mt-8">{t('home.empty')}</p>
      )}

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {vehicles.map((vehicle) => (
          <VehicleCard key={vehicle.id} vehicle={vehicle} />
        ))}
      </div>
    </main>
  )
}