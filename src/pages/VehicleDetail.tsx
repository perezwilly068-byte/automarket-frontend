import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { fetchSeller, type SellerProfile } from '../api/sellers'
import { fetchVehicle, type Vehicle } from '../api/vehicles'
import { useAuth } from '../auth/AuthContext'
import ContactForm from '../components/ContactForm'
import PhotoGallery from '../components/PhotoGallery'
import ReportButton from '../components/ReportButton'
import SaveButton from '../components/SaveButton'
import SellerCard from '../components/SellerCard'
import { formatPrice } from '../utils/format'

interface Result {
  id: string
  vehicle?: Vehicle
  seller?: SellerProfile | null
  error?: boolean
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm text-gray-500">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  )
}

export default function VehicleDetail() {
  const { t } = useTranslation()
  const { id = '' } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [result, setResult] = useState<Result | null>(null)
  const [showContact, setShowContact] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetchVehicle(id)
      .then(async (vehicle) => {
        const seller = await fetchSeller(vehicle.sellerId).catch(() => null)
        if (!cancelled) setResult({ id, vehicle, seller })
      })
      .catch(() => {
        if (!cancelled) setResult({ id, error: true })
      })
    return () => {
      cancelled = true
    }
  }, [id])

  const loading = result?.id !== id

  if (loading) {
    return <main className="mx-auto max-w-6xl px-4 py-8">{t('detail.loading')}</main>
  }

  const vehicle = result.vehicle
  if (result.error || !vehicle) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-8">
        <p className="text-red-600">{t('detail.notFound')}</p>
        <Link to="/" className="mt-4 inline-block text-blue-600 hover:underline">
          {t('detail.back')}
        </Link>
      </main>
    )
  }

  const isOwner = user?.id === String(vehicle.sellerId)
  const location = [vehicle.municipality, vehicle.department].filter(Boolean).join(', ')
  const title = `${vehicle.brand} ${vehicle.model} ${vehicle.year}`

  function handleContact() {
    if (!user) {
      navigate('/login')
      return
    }
    setShowContact(true)
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/" className="text-sm text-blue-600 hover:underline">
        {t('detail.back')}
      </Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <PhotoGallery key={vehicle.id} photos={vehicle.photos} alt={title} />

          <h2 className="mt-8 text-lg font-semibold">{t('detail.specs')}</h2>
          <dl className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-3">
            <Spec label={t('detail.year')} value={String(vehicle.year)} />
            <Spec
              label={t('detail.mileage')}
              value={t('vehicle.mileage', { km: vehicle.mileageKm.toLocaleString('es-GT') })}
            />
            <Spec label={t('detail.fuel')} value={t(`enums.fuel.${vehicle.fuelType}`)} />
            <Spec
              label={t('detail.transmission')}
              value={t(`enums.transmission.${vehicle.transmission}`)}
            />
            <Spec label={t('detail.condition')} value={t(`enums.condition.${vehicle.condition}`)} />
            {location && <Spec label={t('detail.location')} value={location} />}
          </dl>

          {vehicle.description && (
            <>
              <h2 className="mt-8 text-lg font-semibold">{t('detail.description')}</h2>
              <p className="mt-3 whitespace-pre-line">{vehicle.description}</p>
            </>
          )}
        </div>

        <aside className="space-y-4">
          <div>
            <h1 className="text-2xl font-bold">{title}</h1>
            <p className="mt-2 text-3xl font-bold text-blue-600">
              {formatPrice(vehicle.price, vehicle.currency)}
            </p>
            {vehicle.status !== 'ACTIVE' && (
              <span className="mt-2 inline-block rounded-full bg-yellow-100 px-3 py-1 text-sm font-semibold text-yellow-800">
                {t(`detail.status.${vehicle.status}`)}
              </span>
            )}
          </div>

          {!isOwner && (
            <div className="space-y-2">
              {vehicle.status !== 'SOLD' && (
                <>
                  <button
                    onClick={handleContact}
                    className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700"
                  >
                    {t('detail.contact')}
                  </button>
                  {showContact && <ContactForm vehicleId={vehicle.id} />}
                </>
              )}
              <SaveButton vehicleId={vehicle.id} withLabel />
            </div>
          )}

          {result.seller && <SellerCard seller={result.seller} />}

          {!isOwner && <ReportButton vehicleId={vehicle.id} />}
        </aside>
      </div>
    </main>
  )
}