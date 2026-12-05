import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ApiError } from '../api/client'
import {
  createVehicle,
  deletePhoto,
  fetchVehicle,
  updateVehicle,
  uploadPhoto,
  type Photo,
  type Vehicle,
} from '../api/vehicles'
import { useAuth } from '../auth/AuthContext'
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

function toForm(vehicle?: Vehicle): FormState {
  if (!vehicle) return initialForm
  return {
    brand: vehicle.brand,
    model: vehicle.model,
    year: String(vehicle.year),
    mileageKm: String(vehicle.mileageKm),
    price: String(vehicle.price),
    currency: vehicle.currency,
    fuelType: vehicle.fuelType,
    transmission: vehicle.transmission,
    condition: vehicle.condition,
    department: vehicle.department ?? '',
    municipality: vehicle.municipality ?? '',
    description: vehicle.description ?? '',
  }
}

function VehicleForm({ vehicle }: { vehicle?: Vehicle }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const editing = vehicle !== undefined

  const [form, setForm] = useState<FormState>(() => toForm(vehicle))
  const [photos, setPhotos] = useState<Photo[]>(vehicle?.photos ?? [])
  const [files, setFiles] = useState<File[]>([])
  const [error, setError] = useState<string | null>(null)
  const [savedId, setSavedId] = useState<number | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const remaining = MAX_PHOTOS - photos.length

  function update(field: keyof FormState) {
    return (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const value = event.target.value
      setForm((previous) => ({ ...previous, [field]: value }))
    }
  }

  function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? [])

    if (selected.length > remaining) {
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

  async function handleDeletePhoto(photo: Photo) {
    if (!vehicle || !window.confirm(t('edit.confirmDeletePhoto'))) return

    setDeletingId(photo.id)
    setError(null)
    try {
      await deletePhoto(vehicle.id, photo.id)
      setPhotos((previous) => previous.filter((item) => item.id !== photo.id))
    } catch {
      setError(t('edit.deletePhotoError'))
    } finally {
      setDeletingId(null)
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)

    const payload = {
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
    }

    let newId: number | null = null
    try {
      const saved = vehicle
        ? await updateVehicle(vehicle.id, payload)
        : await createVehicle(payload)
      newId = saved.id

      for (const file of files) {
        await uploadPhoto(saved.id, file)
      }
      navigate(`/autos/${saved.id}`)
    } catch (err) {
      if (newId !== null) {
        setSavedId(newId)
        setError(t('sell.photosFailed'))
      } else if (err instanceof ApiError && err.status === 401) {
        setError(t('sell.sessionExpired'))
      } else if (err instanceof ApiError && err.status === 409) {
        setError(t('edit.soldLocked'))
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
      <h1 className="text-3xl font-bold">{editing ? t('edit.title') : t('sell.title')}</h1>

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

        {editing && photos.length > 0 && (
          <div className="sm:col-span-2">
            <span className="text-sm font-medium">{t('edit.currentPhotos')}</span>
            <div className="mt-2 flex flex-wrap gap-3">
              {photos.map((photo) => (
                <div key={photo.id} className="relative">
                  <img src={photo.url} alt="" className="h-24 w-32 rounded-lg object-cover" />
                  <button
                    type="button"
                    disabled={deletingId === photo.id}
                    onClick={() => handleDeletePhoto(photo)}
                    aria-label={t('edit.deletePhoto')}
                    className="absolute right-1 top-1 rounded-full bg-black/70 px-2 text-sm text-white disabled:opacity-50"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="sm:col-span-2">
          {remaining > 0 ? (
            <label className="block">
              <span className="text-sm font-medium">
                {editing ? t('edit.addPhotos', { n: remaining }) : t('sell.photos')}
              </span>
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
          ) : (
            <p className="text-sm text-gray-600">{t('edit.photosFull')}</p>
          )}
        </div>

        {error && (
          <div className="sm:col-span-2">
            <p className="text-sm text-red-600">{error}</p>
            {savedId !== null && (
              <Link to={`/autos/${savedId}`} className="text-sm text-blue-600 hover:underline">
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
          {submitting
            ? editing
              ? t('edit.saving')
              : t('sell.publishing')
            : editing
              ? t('edit.save')
              : t('sell.publish')}
        </button>
      </form>
    </main>
  )
}

interface Result {
  id: string
  vehicle?: Vehicle
  error?: boolean
}

export default function VehicleEditor() {
  const { t } = useTranslation()
  const { id } = useParams()
  const { user } = useAuth()
  const [result, setResult] = useState<Result | null>(null)

  useEffect(() => {
    if (!id) return
    let cancelled = false
    fetchVehicle(id)
      .then((vehicle) => {
        if (!cancelled) setResult({ id, vehicle })
      })
      .catch(() => {
        if (!cancelled) setResult({ id, error: true })
      })
    return () => {
      cancelled = true
    }
  }, [id])

  if (!id) {
    return <VehicleForm key="new" />
  }

  if (result?.id !== id) {
    return <main className="mx-auto max-w-3xl px-4 py-8">{t('detail.loading')}</main>
  }

  const vehicle = result.vehicle
  if (result.error || !vehicle) {
    return <main className="mx-auto max-w-3xl px-4 py-8 text-red-600">{t('detail.notFound')}</main>
  }
  if (String(vehicle.sellerId) !== user?.id) {
    return <main className="mx-auto max-w-3xl px-4 py-8 text-red-600">{t('edit.notOwner')}</main>
  }
  if (vehicle.status === 'SOLD') {
    return <main className="mx-auto max-w-3xl px-4 py-8 text-red-600">{t('edit.soldLocked')}</main>
  }

  return <VehicleForm key={vehicle.id} vehicle={vehicle} />
}