import { useState, type FormEvent } from 'react'
import { api, ApiError, UNREACHABLE } from '../api'
import { money, shortDate } from '../dates'
import { bookingOnNight } from '../stays'
import type { Booking, ISODate, Room } from '../types'
import type { BookingDraft } from './BookingForm'

export function Rooms({
  rooms,
  bookings,
  today,
  onBook,
  onAdded,
}: {
  rooms: Room[]
  bookings: Booking[]
  today: ISODate
  onBook: (draft: BookingDraft) => void
  onAdded: (room: Room) => void
}) {
  return (
    <div className="rooms-layout">
      <ul className="panel room-list">
        {rooms.map((room) => {
          const staying = bookingOnNight(bookings, room.id, today)
          const next = bookings.find(
            (b) => b.room.id === room.id && b.status === 'CONFIRMED' && b.checkIn > today,
          )
          return (
            <li key={room.id}>
              <div className="room-main">
                <h2>{room.name}</h2>
                <p>
                  Sleeps {room.capacity}, {money(room.pricePerNight)} a night
                </p>
              </div>
              <div className="room-status">
                {staying ? (
                  <span className="pill" data-stage="staying">
                    {staying.guestName} until {shortDate(staying.checkOut)}
                  </span>
                ) : (
                  <span className="pill" data-stage="free">
                    Free tonight
                  </span>
                )}
                <small>{next ? `Next arrival ${shortDate(next.checkIn)}` : 'No later bookings'}</small>
              </div>
              <button type="button" className="button small" onClick={() => onBook({ roomId: room.id })}>
                Book
              </button>
            </li>
          )
        })}
      </ul>
      <AddRoom onAdded={onAdded} />
    </div>
  )
}

function AddRoom({ onAdded }: { onAdded: (room: Room) => void }) {
  const [name, setName] = useState('')
  const [capacity, setCapacity] = useState('2')
  const [price, setPrice] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function add(event: FormEvent) {
    event.preventDefault()
    const sleeps = Number(capacity)
    const pricePerNight = Number(price)
    if (!name.trim()) return setError('Give the room a name.')
    if (!Number.isInteger(sleeps) || sleeps < 1) return setError('A room sleeps at least 1 guest.')
    if (!(pricePerNight > 0)) return setError('Enter a price for one night.')

    setBusy(true)
    setError('')
    try {
      const room = await api.addRoom({ name: name.trim(), capacity: sleeps, pricePerNight })
      setName('')
      setCapacity('2')
      setPrice('')
      onAdded(room)
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) setError('You already have a room with that name.')
      else setError(e instanceof Error ? e.message : UNREACHABLE)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="panel add-room" onSubmit={add} noValidate>
      <h2>Add a room</h2>
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
      <label>
        Room name
        <input type="text" value={name} autoComplete="off" onChange={(e) => setName(e.target.value)} />
      </label>
      <div className="pair">
        <label>
          Sleeps
          <input type="number" min="1" step="1" value={capacity} onChange={(e) => setCapacity(e.target.value)} />
        </label>
        <label>
          Price a night ($)
          <input type="number" min="1" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} />
        </label>
      </div>
      <button type="submit" className="button primary" disabled={busy}>
        {busy ? 'Adding…' : 'Add room'}
      </button>
    </form>
  )
}
