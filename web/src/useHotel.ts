import { useCallback, useEffect, useState } from 'react'
import { api, UNREACHABLE } from './api'
import type { Booking, Room } from './types'

/** Rooms and bookings, loaded again after every change and when the window is focused. */
export function useHotel() {
  const [data, setData] = useState<{ rooms: Room[]; bookings: Booking[] } | null>(null)
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)
  const reload = useCallback(() => setVersion((v) => v + 1), [])

  useEffect(() => {
    let ignore = false
    Promise.all([api.rooms(), api.bookings()]).then(
      ([rooms, bookings]) => {
        if (ignore) return
        setData({ rooms, bookings })
        setError('')
      },
      (e) => !ignore && setError(e instanceof Error ? e.message : UNREACHABLE),
    )
    return () => {
      ignore = true
    }
  }, [version])

  useEffect(() => {
    window.addEventListener('focus', reload)
    return () => window.removeEventListener('focus', reload)
  }, [reload])

  return { data, error, reload }
}
