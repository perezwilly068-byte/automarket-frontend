import { useTranslation } from 'react-i18next'
import type { SafePlace } from '../api/places'

interface Props {
  place: SafePlace
  onSelect?: (place: SafePlace) => void
}

export default function PlaceCard({ place, onSelect }: Props) {
  const { t } = useTranslation()
  const location = [place.municipality, place.department].filter(Boolean).join(', ')

  return (
    <div className="rounded-xl border border-gray-200 p-4">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold">{place.name}</h3>
        <span className="shrink-0 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700">
          {t(`places.types.${place.type}`)}
        </span>
      </div>
      <p className="mt-1 text-sm">{place.address}</p>
      <p className="text-sm text-gray-500">{location}</p>
      {place.notes && <p className="mt-1 text-sm text-gray-600">{place.notes}</p>}

      {onSelect && (
        <button
          type="button"
          onClick={() => onSelect(place)}
          className="mt-3 rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium hover:bg-gray-100"
        >
          {t('places.propose')}
        </button>
      )}
    </div>
  )
}