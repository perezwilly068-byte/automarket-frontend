import { useEffect, useState } from 'react'
import { fetchPlaces, type SafePlace } from '../api/places'

interface Result {
  department: string
  places?: SafePlace[]
  error?: boolean
}

export function usePlaces(department: string) {
  const [result, setResult] = useState<Result | null>(null)

  useEffect(() => {
    let cancelled = false
    fetchPlaces(department)
      .then((places) => {
        if (!cancelled) setResult({ department, places })
      })
      .catch(() => {
        if (!cancelled) setResult({ department, error: true })
      })
    return () => {
      cancelled = true
    }
  }, [department])

  const loading = result?.department !== department
  return {
    loading,
    places: loading ? [] : (result?.places ?? []),
    error: !loading && Boolean(result?.error),
  }
}