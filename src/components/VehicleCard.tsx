import { useTranslation } from 'react-i18next'
import type { Vehicle } from '../api/vehicles'

export default function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const { t } = useTranslation()

  const price = new Intl.NumberFormat('es-GT', {
    style: 'currency',
    currency: vehicle.currency,
    maximumFractionDigits: 0,
  }).format(vehicle.price)

  const photo = vehicle.photos[0]

  return (
    <article className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      {photo ? (
        <img
          src={photo.url}
          alt={`${vehicle.brand} ${vehicle.model}`}
          className="h-48 w-full object-cover"
        />
      ) : (
        <div className="flex h-48 items-center justify-center bg-gray-100 text-gray-400">
          {t('vehicle.noPhoto')}
        </div>
      )}
      <div className="p-4">
        <h3 className="text-lg font-semibold">
          {vehicle.brand} {vehicle.model} {vehicle.year}
        </h3>
        <p className="mt-1 text-xl font-bold text-blue-600">{price}</p>
        <p className="mt-1 text-sm text-gray-500">
          {t('vehicle.mileage', { km: vehicle.mileageKm.toLocaleString('es-GT') })}
          {vehicle.municipality ? ` · ${vehicle.municipality}` : ''}
        </p>
      </div>
    </article>
  )
}