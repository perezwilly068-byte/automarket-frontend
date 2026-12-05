import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '../api/client'
import { fetchMyProfile, updateMyProfile, type MyProfile as Profile } from '../api/profile'
import { DEPARTMENTS } from '../data/departments'

const inputClass = 'mt-1 w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2'

function ProfileForm({ profile }: { profile: Profile }) {
  const { t } = useTranslation()
  const [fullName, setFullName] = useState(profile.fullName)
  const [phone, setPhone] = useState(profile.phone)
  const [department, setDepartment] = useState(profile.department ?? '')
  const [municipality, setMunicipality] = useState(profile.municipality ?? '')
  const [bio, setBio] = useState(profile.bio ?? '')
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setSaved(false)
    setSubmitting(true)
    try {
      await updateMyProfile({
        fullName: fullName.trim(),
        phone: phone.trim(),
        department: department || undefined,
        municipality: municipality.trim() || undefined,
        bio: bio.trim() || undefined,
      })
      setSaved(true)
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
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
    <main className="mx-auto max-w-xl px-4 py-8">
      <h1 className="text-3xl font-bold">{t('profile.title')}</h1>
      <p className="mt-2 text-sm text-gray-600">{t('profile.privacy')}</p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <label className="block">
          <span className="text-sm font-medium">{t('auth.fullName')}</span>
          <input
            required
            maxLength={255}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className={inputClass}
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium">{t('auth.phone')}</span>
          <input
            type="tel"
            required
            maxLength={20}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={inputClass}
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium">{t('profile.department')}</span>
          <select value={department} onChange={(e) => setDepartment(e.target.value)} className={inputClass}>
            <option value="">{t('profile.noDepartment')}</option>
            {DEPARTMENTS.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-sm font-medium">{t('profile.municipality')}</span>
          <input
            maxLength={100}
            value={municipality}
            onChange={(e) => setMunicipality(e.target.value)}
            className={inputClass}
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium">{t('profile.bio')}</span>
          <textarea
            rows={4}
            maxLength={500}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className={inputClass}
          />
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}
        {saved && <p className="text-sm text-green-600">{t('profile.saved')}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {submitting ? t('edit.saving') : t('edit.save')}
        </button>
      </form>
    </main>
  )
}

export default function MyProfile() {
  const { t } = useTranslation()
  const [result, setResult] = useState<{ profile?: Profile; error?: boolean } | null>(null)

  useEffect(() => {
    let cancelled = false
    fetchMyProfile()
      .then((profile) => {
        if (!cancelled) setResult({ profile })
      })
      .catch(() => {
        if (!cancelled) setResult({ error: true })
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (!result) {
    return <main className="mx-auto max-w-xl px-4 py-8">{t('detail.loading')}</main>
  }
  if (result.error || !result.profile) {
    return (
      <main className="mx-auto max-w-xl px-4 py-8 text-red-600">{t('profile.error')}</main>
    )
  }
  return <ProfileForm profile={result.profile} />
}