import { useState } from 'react'
import { daysBetween, money, plural, stayDates } from '../dates'
import { stageLabel, stageOf, type Stage } from '../stays'
import type { Booking, ISODate } from '../types'

const filters = {
  upcoming: { label: 'Upcoming', stages: ['upcoming'], empty: 'No upcoming bookings.' },
  now: { label: 'Today', stages: ['arriving', 'staying', 'leaving'], empty: 'Nobody is staying today.' },
  past: { label: 'Past', stages: ['past'], empty: 'No past stays yet.' },
  cancelled: { label: 'Cancelled', stages: ['cancelled'], empty: 'No cancelled bookings.' },
  all: {
    label: 'All',
    stages: ['upcoming', 'arriving', 'staying', 'leaving', 'past', 'cancelled'],
    empty: 'No bookings yet.',
  },
} satisfies Record<string, { label: string; stages: Stage[]; empty: string }>

type Filter = keyof typeof filters

export function Bookings({
  bookings,
  today,
  onOpen,
}: {
  bookings: Booking[]
  today: ISODate
  onOpen: (id: number) => void
}) {
  const [filter, setFilter] = useState<Filter>('all')
  const [search, setSearch] = useState('')

  const inFilter = (b: Booking, f: Filter) =>
    (filters[f].stages as Stage[]).includes(stageOf(b, today))
  const query = search.trim().toLowerCase()
  // Current and coming stays first. Finished and cancelled ones follow, newest first.
  const done = (b: Booking) => ['past', 'cancelled'].includes(stageOf(b, today))
  const shown = bookings
    .filter((b) => inFilter(b, filter) && b.guestName.toLowerCase().includes(query))
    .sort(
      (a, b) =>
        Number(done(a)) - Number(done(b)) ||
        (done(a) ? b.checkIn.localeCompare(a.checkIn) : a.checkIn.localeCompare(b.checkIn)),
    )

  return (
    <section className="panel" aria-label="Bookings">
      <div className="toolbar">
        <div className="segments" role="group" aria-label="Show">
          {(Object.keys(filters) as Filter[]).map((f) => (
            <button type="button" key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {filters[f].label}
              <span>{bookings.filter((b) => inFilter(b, f)).length}</span>
            </button>
          ))}
        </div>
        <label className="search">
          <span className="visually-hidden">Find a guest</span>
          <input
            type="search"
            placeholder="Find a guest"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
      </div>

      {shown.length === 0 ? (
        <p className="empty">
          {query ? `No guest matches “${search.trim()}” here.` : filters[filter].empty}
        </p>
      ) : (
        <table className="bookings">
          <thead>
            <tr>
              <th scope="col">Guest</th>
              <th scope="col">Room</th>
              <th scope="col">Dates</th>
              <th scope="col">Guests</th>
              <th scope="col">Total</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((b) => {
              const stage = stageOf(b, today)
              return (
                <tr key={b.id} onClick={() => onOpen(b.id)}>
                  <td className="cell-guest">
                    <button type="button" className="link-button">
                      {b.guestName}
                    </button>
                  </td>
                  <td className="cell-room">{b.room.name}</td>
                  <td className="cell-dates">
                    {stayDates(b.checkIn, b.checkOut)}
                    <small>{plural(daysBetween(b.checkIn, b.checkOut), 'night')}</small>
                  </td>
                  <td className="cell-guests">{plural(b.guests, 'guest')}</td>
                  <td className="cell-total">{money(b.totalPrice)}</td>
                  <td className="cell-status">
                    <span className="pill" data-stage={stage}>
                      {stageLabel[stage]}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </section>
  )
}
