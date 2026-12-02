import { useTranslation } from 'react-i18next'
import type { SellerProfile } from '../api/sellers'

export default function SellerCard({ seller }: { seller: SellerProfile }) {
  const { t } = useTranslation()

  const memberSince = new Intl.DateTimeFormat('es-GT', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(seller.memberSince))

  const location = [seller.municipality, seller.department].filter(Boolean).join(', ')

  return (
    <section className="rounded-xl border border-gray-200 p-4">
      <h2 className="text-lg font-semibold">{t('detail.seller')}</h2>

      <p className="mt-2 flex items-center gap-2 font-medium">
        {seller.fullName}
        {seller.verified && (
          <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700">
            {t('detail.verified')}
          </span>
        )}
      </p>

      {location && <p className="text-sm text-gray-500">{location}</p>}
      <p className="mt-1 text-sm text-gray-500">{t('detail.memberSince', { date: memberSince })}</p>
      {seller.bio && <p className="mt-3 text-sm">{seller.bio}</p>}

      <p className="mt-3 text-sm text-gray-600">
        {t('detail.activeCars')}: {seller.activeVehicles} · {t('detail.soldCars')}: {seller.soldVehicles}
      </p>
    </section>
  )
}