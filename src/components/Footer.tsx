import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export default function Footer() {
  const { t } = useTranslation()

  return (
    <footer className="mt-12 border-t border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-gray-600 sm:flex-row sm:items-center sm:justify-between">
        <p>{t('footer.rights', { year: new Date().getFullYear() })}</p>
        <Link to="/lugares-seguros" className="font-medium text-blue-600 hover:underline">
          {t('footer.places')}
        </Link>
      </div>
    </footer>
  )
}