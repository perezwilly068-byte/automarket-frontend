import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { fetchSavedIds, saveVehicle, unsaveVehicle } from '../api/saved'
import { useAuth } from '../auth/AuthContext'

interface SavedContextValue {
  ready: boolean
  isSaved: (vehicleId: number) => boolean
  toggle: (vehicleId: number) => Promise<void>
}

const SavedContext = createContext<SavedContextValue | null>(null)
const EMPTY = new Set<number>()

export function SavedProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const userId = user?.id
  const [state, setState] = useState<{ userId: string; ids: Set<number> } | null>(null)

  useEffect(() => {
    if (!userId) return
    let cancelled = false
    fetchSavedIds()
      .then((list) => {
        if (!cancelled) setState({ userId, ids: new Set(list) })
      })
      .catch(() => {
        if (!cancelled) setState({ userId, ids: new Set() })
      })
    return () => {
      cancelled = true
    }
  }, [userId])

  // The saved list only counts if it belongs to the user who is logged in now
  const current = state && state.userId === userId ? state : null
  const ids = current?.ids ?? EMPTY

  async function toggle(vehicleId: number) {
    if (!userId) return
    const wasSaved = ids.has(vehicleId)

    if (wasSaved) {
      await unsaveVehicle(vehicleId)
    } else {
      await saveVehicle(vehicleId)
    }

    setState((previous) => {
      const next = new Set(previous?.userId === userId ? previous.ids : ids)
      if (wasSaved) {
        next.delete(vehicleId)
      } else {
        next.add(vehicleId)
      }
      return { userId, ids: next }
    })
  }

  return (
    <SavedContext.Provider
      value={{ ready: current !== null, isSaved: (vehicleId) => ids.has(vehicleId), toggle }}
    >
      {children}
    </SavedContext.Provider>
  )
}

export function useSaved(): SavedContextValue {
  const context = useContext(SavedContext)
  if (!context) {
    throw new Error('useSaved must be used inside SavedProvider')
  }
  return context
}