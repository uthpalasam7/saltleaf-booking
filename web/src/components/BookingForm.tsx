import { useEffect, useState, type FormEvent } from 'react'
import { api, ApiError, UNREACHABLE } from '../api'
import { addDays, daysBetween, money, plural } from '../dates'
import type { Booking, ISODate, Room } from '../types'
import { Sheet } from './Sheet'

export interface BookingDraft {
  roomId?: number
  checkIn?: ISODate
}

export function BookingForm({
  rooms,
  draft,
  today,
  onClose,
  onSaved,
}: {
  rooms: Room[]
  draft: BookingDraft
  today: ISODate
  onClose: () => void
  onSaved: (booking: Booking) => void
}) {
  const [checkIn, setCheckIn] = useState(draft.checkIn ?? today)
  const [checkOut, setCheckOut] = useState(addDays(draft.checkIn ?? today, 1))
  const [guests, setGuests] = useState(1)
  const [roomId, setRoomId] = useState(draft.roomId)
  const [name, setName] = useState('')
  // Which rooms the service says are free, remembered with the dates asked for.
  const [answer, setAnswer] = useState<{ dates: string; ids: number[] } | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [fields, setFields] = useState<Record<string, string>>({})
  const [refresh, setRefresh] = useState(0)

  const datesOk = Boolean(checkIn && checkOut && checkOut > checkIn)
  const dates = `${checkIn}/${checkOut}/${refresh}`
  const free = answer?.dates === dates ? answer.ids : null
  const nights = datesOk ? daysBetween(checkIn, checkOut) : 0

  useEffect(() => {
    if (!datesOk) return
    let ignore = false
    api
      .freeRooms(checkIn, checkOut)
      .then((list) => !ignore && setAnswer({ dates, ids: list.map((r) => r.id) }))
      .catch((e) => !ignore && setError(e instanceof Error ? e.message : UNREACHABLE))
    return () => {
      ignore = true
    }
  }, [checkIn, checkOut, datesOk, dates])

  function problemWith(room: Room): string {
    if (guests > room.capacity) return `Sleeps ${room.capacity}`
    if (free && !free.includes(room.id)) return 'Taken for these dates'
    return ''
  }

  const chosen = rooms.find((r) => r.id === roomId)
  const room = chosen && free && !problemWith(chosen) ? chosen : undefined

  async function save(event: FormEvent) {
    event.preventDefault()
    setError('')
    const missing: Record<string, string> = {}
    if (!room) missing.roomId = 'Choose a free room.'
    if (!name.trim()) missing.guestName = "Enter the guest's name."
    setFields(missing)
    if (!room || !name.trim() || !datesOk) return

    setSaving(true)
    try {
      onSaved(await api.book({ roomId: room.id, guestName: name.trim(), guests, checkIn, checkOut }))
    } catch (e) {
      setError(e instanceof Error ? e.message : UNREACHABLE)
      if (e instanceof ApiError) setFields(e.fields)
      // Someone else may have taken the room, so ask again which rooms are free.
      setRefresh((n) => n + 1)
      setSaving(false)
    }
  }

  return (
    <Sheet title="New booking" onClose={onClose}>
      <form onSubmit={save} noValidate>
        {error && (
          <p className="alert" role="alert">
            {error}
          </p>
        )}

        <div className="pair">
          <label>
            Check-in
            <input
              type="date"
              value={checkIn}
              min={today}
              required
              onChange={(e) => {
                const value = e.target.value
                setCheckIn(value)
                if (value && checkOut <= value) setCheckOut(addDays(value, 1))
              }}
            />
          </label>
          <label>
            Check-out
            <input
              type="date"
              value={checkOut}
              min={checkIn ? addDays(checkIn, 1) : today}
              required
              onChange={(e) => setCheckOut(e.target.value)}
            />
          </label>
        </div>
        {!datesOk && <p className="field-error">Check-out must be after check-in.</p>}
        {fields.checkIn && <p className="field-error">Check-in can't be in the past.</p>}

        <div className="stepper-row">
          <span id="guests-label">Guests</span>
          <div className="stepper" role="group" aria-labelledby="guests-label">
            <button type="button" onClick={() => setGuests(guests - 1)} disabled={guests <= 1} aria-label="One guest fewer">
              −
            </button>
            <output aria-live="polite">{guests}</output>
            <button
              type="button"
              onClick={() => setGuests(guests + 1)}
              disabled={guests >= Math.max(1, ...rooms.map((r) => r.capacity))}
              aria-label="One guest more"
            >
              +
            </button>
          </div>
        </div>

        <fieldset>
          <legend>Room</legend>
          {rooms.map((r) => {
            const problem = problemWith(r)
            const checking = datesOk && !free && !problem
            return (
              <label key={r.id} className="option" data-off={Boolean(problem) || undefined}>
                <input
                  type="radio"
                  name="room"
                  checked={roomId === r.id && !problem}
                  disabled={Boolean(problem) || !free}
                  onChange={() => setRoomId(r.id)}
                />
                <span className="option-name">
                  {r.name}
                  <small>
                    Sleeps {r.capacity}, {money(r.pricePerNight)} a night
                  </small>
                </span>
                <span className="option-state">
                  {problem || (checking ? 'Checking…' : datesOk ? 'Free' : '')}
                </span>
              </label>
            )
          })}
          {fields.roomId && <p className="field-error">{fields.roomId}</p>}
        </fieldset>

        <label>
          Guest name
          <input
            type="text"
            value={name}
            autoComplete="off"
            aria-invalid={Boolean(fields.guestName)}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        {fields.guestName && <p className="field-error">{fields.guestName}</p>}

        <footer className="sheet-foot">
          <p className="total">
            {room ? (
              <>
                <strong>{money(nights * room.pricePerNight)}</strong>
                <span>
                  {plural(nights, 'night')} at {money(room.pricePerNight)}
                </span>
              </>
            ) : (
              <span>{datesOk ? `${plural(nights, 'night')}. Choose a room to see the total.` : ''}</span>
            )}
          </p>
          <button type="submit" className="button primary" disabled={saving || !datesOk}>
            {saving ? 'Saving…' : 'Save booking'}
          </button>
        </footer>
      </form>
    </Sheet>
  )
}
