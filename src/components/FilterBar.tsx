import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { DEPARTMENTS } from '../data/departments'

interface Props {
  params: URLSearchParams
  onApply: (params: URLSearchParams) => void
}

const FIELDS = [
  'q',
  'minPrice',
  'maxPrice',
  'minYear',
  'maxYear',
  'condition',
  'department',
  'sort',
]

const inputClass = 'mt-1 w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2'

export default function FilterBar({ params, onApply }: Props) {
  const { t } = useTranslation()
  const get = (name: string) => params.get(name) ?? ''

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const next = new URLSearchParams()
    for (const field of FIELDS) {
      const value = String(data.get(field) ?? '').trim()
      if (value) next.set(field, value)
    }
    onApply(next)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-6 grid gap-4 rounded-xl border border-gray-200 p-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      <label className="block sm:col-span-2 lg:col-span-4">
        <span className="text-sm font-medium">{t('filters.search')}</span>
        <input name="q" type="search" defaultValue={get('q')} className={inputClass} />
      </label>

      <label className="block">
        <span className="text-sm font-medium">{t('filters.minPrice')}</span>
        <input name="minPrice" type="number" min={0} defaultValue={get('minPrice')} className={inputClass} />
      </label>

      <label className="block">
        <span className="text-sm font-medium">{t('filters.maxPrice')}</span>
        <input name="maxPrice" type="number" min={0} defaultValue={get('maxPrice')} className={inputClass} />
      </label>

      <label className="block">
        <span className="text-sm font-medium">{t('filters.minYear')}</span>
        <input name="minYear" type="number" min={1950} max={2100} defaultValue={get('minYear')} className={inputClass} />
      </label>

      <label className="block">
        <span className="text-sm font-medium">{t('filters.maxYear')}</span>
        <input name="maxYear" type="number" min={1950} max={2100} defaultValue={get('maxYear')} className={inputClass} />
      </label>

      <label className="block">
        <span className="text-sm font-medium">{t('filters.condition')}</span>
        <select name="condition" defaultValue={get('condition')} className={inputClass}>
          <option value="">{t('filters.conditionAll')}</option>
          <option value="NEW">{t('filters.conditionNew')}</option>
          <option value="USED">{t('filters.conditionUsed')}</option>
        </select>
      </label>

      <label className="block">
        <span className="text-sm font-medium">{t('filters.department')}</span>
        <select name="department" defaultValue={get('department')} className={inputClass}>
          <option value="">{t('filters.departmentAll')}</option>
          {DEPARTMENTS.map((department) => (
            <option key={department} value={department}>
              {department}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="text-sm font-medium">{t('filters.sort')}</span>
        <select name="sort" defaultValue={get('sort')} className={inputClass}>
          <option value="">{t('filters.sortNewest')}</option>
          <option value="price,asc">{t('filters.sortPriceAsc')}</option>
          <option value="price,desc">{t('filters.sortPriceDesc')}</option>
          <option value="year,desc">{t('filters.sortYearDesc')}</option>
        </select>
      </label>

      <div className="flex items-end gap-2">
        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
        >
          {t('filters.apply')}
        </button>
        <button
          type="button"
          onClick={() => onApply(new URLSearchParams())}
          className="rounded-lg px-4 py-2 font-medium text-blue-600 hover:underline"
        >
          {t('filters.clear')}
        </button>
      </div>
    </form>
  )
}