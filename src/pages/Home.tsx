import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { fetchVehicles, type Page, type Vehicle } from '../api/vehicles'
import FilterBar from '../components/FilterBar'
import VehicleCard from '../components/VehicleCard'

interface Result {
  query: string
  page?: Page<Vehicle>
  error?: boolean
}

export default function Home() {
  const { t } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.toString()
  const [result, setResult] = useState<Result | null>(null)

  useEffect(() => {
    let cancelled = false
    fetchVehicles(new URLSearchParams(query))
      .then((page) => {
        if (!cancelled) setResult({ query, page })
      })
      .catch(() => {
        if (!cancelled) setResult({ query, error: true })
      })
    return () => {
      cancelled = true
    }
  }, [query])

  // While a new search is loading, keep showing the previous results, dimmed
  const loading = result?.query !== query
  const page = result?.page
  const failed = !loading && result?.error

  const parsed = Number(searchParams.get('page') ?? '0')
  const currentPage = Number.isInteger(parsed) && parsed >= 0 ? parsed : 0
  const hasFilters = Array.from(searchParams.keys()).some((key) => key !== 'page' && key !== 'size')

  function goToPage(target: number) {
    const next = new URLSearchParams(searchParams)
    if (target === 0) {
      next.delete('page')
    } else {
      next.set('page', String(target))
    }
    setSearchParams(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-bold">{t('home.title')}</h1>
      <p className="mt-2 text-gray-600">{t('home.subtitle')}</p>

      <FilterBar key={query} params={searchParams} onApply={setSearchParams} />

      {failed && <p className="mt-8 text-red-600">{t('home.error')}</p>}
      {!result && <p className="mt-8">{t('home.loading')}</p>}

      {page && !failed && (
        <>
          <p className="mt-6 text-sm text-gray-600">
            {t('home.results', { count: page.totalElements })}
          </p>

          {page.content.length === 0 && !loading && (
            <p className="mt-4">{hasFilters ? t('home.emptyFiltered') : t('home.empty')}</p>
          )}

          <div
            className={`mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 ${loading ? 'opacity-50' : ''}`}
          >
            {page.content.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} />
            ))}
          </div>

          {page.totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-4">
              <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 0}
                className="rounded-lg border border-gray-300 px-4 py-2 disabled:opacity-40"
              >
                {t('pagination.previous')}
              </button>
              <span className="text-sm text-gray-600">
                {t('pagination.page', { current: currentPage + 1, total: page.totalPages })}
              </span>
              <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage + 1 >= page.totalPages}
                className="rounded-lg border border-gray-300 px-4 py-2 disabled:opacity-40"
              >
                {t('pagination.next')}
              </button>
            </div>
          )}
        </>
      )}
    </main>
  )
}