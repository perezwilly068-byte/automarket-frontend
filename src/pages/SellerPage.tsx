import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { fetchSeller, fetchSellerVehicles, type SellerProfile } from '../api/sellers'
import type { Vehicle } from '../api/vehicles'
import SellerCard from '../components/SellerCard'
import VehicleCard from '../components/VehicleCard'

type Tab = 'ACTIVE' | 'SOLD'

interface SellerResult {
  id: string
  seller?: SellerProfile
  error?: boolean
}

interface ListResult {
  key: string
  vehicles?: Vehicle[]
}

export default function SellerPage() {
  const { t } = useTranslation()
  const { id = '' } = useParams()
  const [tab, setTab] = useState<Tab>('ACTIVE')
  const [sellerResult, setSellerResult] = useState<SellerResult | null>(null)
  const [listResult, setListResult] = useState<ListResult | null>(null)

  useEffect(() => {
    let cancelled = false
    fetchSeller(Number(id))
      .then((seller) => {
        if (!cancelled) setSellerResult({ id, seller })
      })
      .catch(() => {
        if (!cancelled) setSellerResult({ id, error: true })
      })
    return () => {
      cancelled = true
    }
  }, [id])

  useEffect(() => {
    let cancelled = false
    const key = `${id}-${tab}`
    fetchSellerVehicles(Number(id), tab)
      .then((page) => {
        if (!cancelled) setListResult({ key, vehicles: page.content })
      })
      .catch(() => {
        if (!cancelled) setListResult({ key, vehicles: [] })
      })
    return () => {
      cancelled = true
    }
  }, [id, tab])

  if (!sellerResult || sellerResult.id !== id) {
    return <main className="mx-auto max-w-6xl px-4 py-8">{t('sellerPage.loading')}</main>
  }

  const seller = sellerResult.seller
  if (sellerResult.error || !seller) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-8">
        <p className="text-red-600">{t('sellerPage.notFound')}</p>
      </main>
    )
  }

  const listKey = `${id}-${tab}`
  const listLoading = listResult?.key !== listKey
  const vehicles = listResult?.vehicles ?? []

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="max-w-md">
        <SellerCard seller={seller} linkToProfile={false} />
      </div>

      <div className="mt-8 flex gap-2">
        <button
          onClick={() => setTab('ACTIVE')}
          className={`rounded-full border px-4 py-1.5 text-sm font-medium ${
            tab === 'ACTIVE' ? 'border-blue-600 bg-blue-600 text-white' : 'border-gray-300'
          }`}
        >
          {t('sellerPage.tabActive', { n: seller.activeVehicles })}
        </button>
        <button
          onClick={() => setTab('SOLD')}
          className={`rounded-full border px-4 py-1.5 text-sm font-medium ${
            tab === 'SOLD' ? 'border-blue-600 bg-blue-600 text-white' : 'border-gray-300'
          }`}
        >
          {t('sellerPage.tabSold', { n: seller.soldVehicles })}
        </button>
      </div>

      {!listLoading && vehicles.length === 0 && (
        <p className="mt-6">
          {tab === 'ACTIVE' ? t('sellerPage.emptyActive') : t('sellerPage.emptySold')}
        </p>
      )}

      <div
        className={`mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 ${listLoading ? 'opacity-50' : ''}`}
      >
        {vehicles.map((vehicle) => (
          <VehicleCard key={vehicle.id} vehicle={vehicle} />
        ))}
      </div>
    </main>
  )
}