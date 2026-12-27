import { useState } from 'react'
import { api, UNREACHABLE } from '../api'
import { daysBetween, longDate, money, plural, stayDates } from '../dates'
import { stageLabel, stageOf } from '../stays'
import type { Booking, ISODate } from '../types'
import { Sheet } from './Sheet'

export function BookingDetails({
  booking,
  today,
  onClose,
  onCancelled,
}: {
  booking: Booking
  today: ISODate
  onClose: () => void
  onCancelled: (booking: Booking) => void
}) {
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const stage = stageOf(booking, today)
  const canCancel = !['cancelled', 'past', 'leaving'].includes(stage)

  async function cancel() {
    setBusy(true)
    try {
      onCancelled(await api.cancel(booking.id))
    } catch (e) {
      setError(e instanceof Error ? e.message : UNREACHABLE)
      setBusy(false)
    }
  }

  return (
    <Sheet title={booking.guestName} onClose={onClose}>
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
      <p>
        <span className="pill" data-stage={stage}>
          {stageLabel[stage]}
        </span>
      </p>
      <dl className="facts">
        <dt>Room</dt>
        <dd>{booking.room.name}</dd>
        <dt>Check-in</dt>
        <dd>{longDate(booking.checkIn)}</dd>
        <dt>Check-out</dt>
        <dd>{longDate(booking.checkOut)}</dd>
        <dt>Stay</dt>
        <dd>
          {plural(daysBetween(booking.checkIn, booking.checkOut), 'night')},{' '}
          {plural(booking.guests, 'guest')}
        </dd>
        <dt>Total</dt>
        <dd>{money(booking.totalPrice)}</dd>
      </dl>

      {canCancel &&
        (asking ? (
          <div className="confirm" role="group" aria-label="Confirm cancelling">
            <p>
              Cancel this booking? {booking.room.name} becomes free for{' '}
              {stayDates(booking.checkIn, booking.checkOut)}.
            </p>
            <button type="button" className="button" onClick={() => setAsking(false)} autoFocus>
              Keep booking
            </button>
            <button type="button" className="button danger" onClick={cancel} disabled={busy}>
              {busy ? 'Cancelling…' : 'Cancel booking'}
            </button>
          </div>
        ) : (
          <button type="button" className="button quiet-danger" onClick={() => setAsking(true)}>
            Cancel booking
          </button>
        ))}
    </Sheet>
  )
}
