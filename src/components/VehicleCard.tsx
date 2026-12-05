import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { Vehicle } from '../api/vehicles'
import { formatPrice } from '../utils/format'
import SaveButton from './SaveButton'

export default function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const { t } = useTranslation()
  const photo = vehicle.photos[0]

  return (
    <div className="relative">
      <Link
        to={`/autos/${vehicle.id}`}
        className="block overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
      >
        <div className="relative">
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
          {vehicle.status !== 'ACTIVE' && (
            <span className="absolute left-3 top-3 rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-800">
              {t(`detail.status.${vehicle.status}`)}
            </span>
          )}
        </div>
        <div className="p-4">
          <h3 className="text-lg font-semibold">
            {vehicle.brand} {vehicle.model} {vehicle.year}
          </h3>
          <p className="mt-1 text-xl font-bold text-blue-600">
            {formatPrice(vehicle.price, vehicle.currency)}
          </p>
          <p className="mt-1 text-sm text-gray-500">
            {t('vehicle.mileage', { km: vehicle.mileageKm.toLocaleString('es-GT') })}
            {vehicle.municipality ? ` · ${vehicle.municipality}` : ''}
          </p>
        </div>
      </Link>

      <SaveButton vehicleId={vehicle.id} className="absolute right-3 top-3" />
    </div>
  )
}