import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ApiError } from '../api/client'
import { createVehicle, uploadPhoto } from '../api/vehicles'
import { DEPARTMENTS } from '../data/departments'

const FUEL_TYPES = ['GASOLINE', 'DIESEL', 'HYBRID', 'ELECTRIC', 'OTHER']
const TRANSMISSIONS = ['MANUAL', 'AUTOMATIC']
const CONDITIONS = ['USED', 'NEW']
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_PHOTOS = 8
const MAX_SIZE = 5 * 1024 * 1024

const inputClass = 'mt-1 w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2'

const initialForm = {
  brand: '',
  model: '',
  year: '',
  mileageKm: '',
  price: '',
  currency: 'GTQ',
  fuelType: 'GASOLINE',
  transmission: 'MANUAL',
  condition: 'USED',
  department: '',
  municipality: '',
  description: '',
}

type FormState = typeof initialForm

export default function Sell() {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const [form, setForm] = useState<FormState>(initialForm)
  const [files, setFiles] = useState<File[]>([])
  const [error, setError] = useState<string | null>(null)
  const [createdId, setCreatedId] = useState<number | null>(null)
  const [submitting, setSubmitting] = useState(false)

  function update(field: keyof FormState) {
    return (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const value = event.target.value
      setForm((previous) => ({ ...previous, [field]: value }))
    }
  }

  function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? [])

    if (selected.length > MAX_PHOTOS) {
      setError(t('sell.tooManyPhotos'))
      event.target.value = ''
      setFiles([])
      return
    }
    if (selected.some((file) => !ALLOWED_TYPES.includes(file.type) || file.size > MAX_SIZE)) {
      setError(t('sell.badPhoto'))
      event.target.value = ''
      setFiles([])
      return
    }

    setError(null)
    setFiles(selected)
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)

    let newId: number | null = null
    try {
      const vehicle = await createVehicle({
        brand: form.brand.trim(),
        model: form.model.trim(),
        year: Number(form.year),
        mileageKm: Number(form.mileageKm),
        price: Number(form.price),
        currency: form.currency,
        fuelType: form.fuelType,
        transmission: form.transmission,
        condition: form.condition,
        department: form.department,
        municipality: form.municipality.trim() || undefined,
        description: form.description.trim() || undefined,
      })
      newId = vehicle.id

      for (const file of files) {
        await uploadPhoto(vehicle.id, file)
      }
      navigate(`/autos/${vehicle.id}`)
    } catch (err) {
      if (newId !== null) {
        setCreatedId(newId)
        setError(t('sell.photosFailed'))
      } else if (err instanceof ApiError && err.status === 401) {
        setError(t('sell.sessionExpired'))
      } else if (err instanceof ApiError && err.status === 400) {
        setError(t('auth.invalidData'))
      } else {
        setError(t('auth.genericError'))
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-3xl font-bold">{t('sell.title')}</h1>

      <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium">{t('sell.brand')}</span>
          <input required maxLength={60} value={form.brand} onChange={update('brand')} className={inputClass} />
        </label>

        <label className="block">
          <span className="text-sm font-medium">{t('sell.model')}</span>
          <input required maxLength={60} value={form.model} onChange={update('model')} className={inputClass} />
        </label>

        <label className="block">
          <span className="text-sm font-medium">{t('sell.year')}</span>
          <input
            type="number"
            required
            min={1950}
            max={new Date().getFullYear() + 1}
            value={form.year}
            onChange={update('year')}
            className={inputClass}
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium">{t('sell.mileage')}</span>
          <input
            type="number"
            required
            min={0}
            value={form.mileageKm}
            onChange={update('mileageKm')}
            className={inputClass}
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium">{t('sell.price')}</span>
          <input
            type="number"
            required
            min={1}
            value={form.price}
            onChange={update('price')}
            className={inputClass}
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium">{t('sell.currency')}</span>
          <select value={form.currency} onChange={update('currency')} className={inputClass}>
            <option value="GTQ">{t('sell.currencyGTQ')}</option>
            <option value="USD">{t('sell.currencyUSD')}</option>
          </select>
        </label>

        <label className="block">
          <span className="text-sm font-medium">{t('detail.fuel')}</span>
          <select value={form.fuelType} onChange={update('fuelType')} className={inputClass}>
            {FUEL_TYPES.map((value) => (
              <option key={value} value={value}>
                {t(`enums.fuel.${value}`)}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-sm font-medium">{t('detail.transmission')}</span>
          <select value={form.transmission} onChange={update('transmission')} className={inputClass}>
            {TRANSMISSIONS.map((value) => (
              <option key={value} value={value}>
                {t(`enums.transmission.${value}`)}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-sm font-medium">{t('detail.condition')}</span>
          <select value={form.condition} onChange={update('condition')} className={inputClass}>
            {CONDITIONS.map((value) => (
              <option key={value} value={value}>
                {t(`enums.condition.${value}`)}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-sm font-medium">{t('filters.department')}</span>
          <select required value={form.department} onChange={update('department')} className={inputClass}>
            <option value="" disabled>
              {t('sell.chooseDepartment')}
            </option>
            {DEPARTMENTS.map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </select>
        </label>

        <label className="block sm:col-span-2">
          <span className="text-sm font-medium">{t('sell.municipality')}</span>
          <input
            maxLength={100}
            value={form.municipality}
            onChange={update('municipality')}
            className={inputClass}
          />
        </label>

        <label className="block sm:col-span-2">
          <span className="text-sm font-medium">{t('detail.description')}</span>
          <textarea
            rows={5}
            maxLength={2000}
            value={form.description}
            onChange={update('description')}
            className={inputClass}
          />
        </label>

        <label className="block sm:col-span-2">
          <span className="text-sm font-medium">{t('sell.photos')}</span>
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFiles}
            className={inputClass}
          />
          {files.length > 0 && (
            <span className="text-sm text-gray-600">
              {t('sell.photosSelected', { count: files.length })}
            </span>
          )}
        </label>

        {error && (
          <div className="sm:col-span-2">
            <p className="text-sm text-red-600">{error}</p>
            {createdId !== null && (
              <Link to={`/autos/${createdId}`} className="text-sm text-blue-600 hover:underline">
                {t('sell.viewCar')}
              </Link>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50 sm:col-span-2"
        >
          {submitting ? t('sell.publishing') : t('sell.publish')}
        </button>
      </form>
    </main>
  )
}