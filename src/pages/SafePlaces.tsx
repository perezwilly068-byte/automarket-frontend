import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import PlaceCard from '../components/PlaceCard'
import { DEPARTMENTS } from '../data/departments'
import { usePlaces } from '../hooks/usePlaces'

export default function SafePlaces() {
  const { t } = useTranslation()
  const [department, setDepartment] = useState('')
  const { places, loading, error } = usePlaces(department)

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-3xl font-bold">{t('places.title')}</h1>
      <p className="mt-2 text-gray-600">{t('places.intro')}</p>

      <section className="mt-6 rounded-xl bg-yellow-50 p-4 text-yellow-900">
        <h2 className="font-semibold">{t('places.tipsTitle')}</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
          <li>{t('places.tip1')}</li>
          <li>{t('places.tip2')}</li>
          <li>{t('places.tip3')}</li>
          <li>{t('places.tip4')}</li>
          <li>{t('places.tip5')}</li>
        </ul>
      </section>

      <label className="mt-6 block">
        <span className="text-sm font-medium">{t('places.department')}</span>
        <select
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          className="mt-1 w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2"
        >
          <option value="">{t('places.allDepartments')}</option>
          {DEPARTMENTS.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </label>

      <div className="mt-6 space-y-3">
        {loading && <p>{t('places.loading')}</p>}
        {error && <p className="text-red-600">{t('places.error')}</p>}
        {!loading && !error && places.length === 0 && <p>{t('places.empty')}</p>}
        {places.map((place) => (
          <PlaceCard key={place.id} place={place} />
        ))}
      </div>
    </main>
  )
}