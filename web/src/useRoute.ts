import { useEffect, useState } from 'react'

export const routes = ['today', 'bookings', 'rooms'] as const
export type Route = (typeof routes)[number]

const read = (): Route => routes.find((r) => window.location.hash === `#/${r}`) ?? 'today'

/** Three pages kept in the address, so Back and Refresh work. */
export function useRoute(): Route {
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const onChange = () => {
      setRoute(read())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}
