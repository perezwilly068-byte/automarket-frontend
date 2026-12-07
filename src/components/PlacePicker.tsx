import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { SafePlace } from '../api/places'
import { DEPARTMENTS } from '../data/departments'
import { usePlaces } from '../hooks/usePlaces'
import PlaceCard from './PlaceCard'

interface Props {
  onSelect: (place: SafePlace) => void
  onClose: () => void
}

export default function PlacePicker({ onSelect, onClose }: Props) {
  const { t } = useTranslation()
  const [department, setDepartment] = useState('')
  const { places, loading, error } = usePlaces(department)

  return (
    <div className="mt-4 rounded-xl border border-gray-200 p-4">
      <div className="flex items-center justify-between gap-2">
        <select
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          aria-label={t('places.department')}
          className="rounded-lg border border-gray-300 bg-transparent px-3 py-2"
        >
          <option value="">{t('places.allDepartments')}</option>
          {DEPARTMENTS.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
        <button type="button" onClick={onClose} className="text-sm text-blue-600 hover:underline">
          {t('places.close')}
        </button>
      </div>

      <div className="mt-3 space-y-3">
        {loading && <p className="text-sm">{t('places.loading')}</p>}
        {error && <p className="text-sm text-red-600">{t('places.error')}</p>}
        {!loading && !error && places.length === 0 && (
          <p className="text-sm text-gray-600">{t('places.empty')}</p>
        )}
        {places.map((place) => (
          <PlaceCard key={place.id} place={place} onSelect={onSelect} />
        ))}
      </div>
    </div>
  )
}