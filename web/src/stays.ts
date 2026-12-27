import { daysBetween, plural } from './dates'
import type { Booking, ISODate, Room } from './types'

export type Stage = 'cancelled' | 'past' | 'arriving' | 'staying' | 'leaving' | 'upcoming'

export function stageOf(booking: Booking, today: ISODate): Stage {
  if (booking.status === 'CANCELLED') return 'cancelled'
  if (booking.checkOut < today) return 'past'
  if (booking.checkOut === today) return 'leaving'
  if (booking.checkIn === today) return 'arriving'
  return booking.checkIn < today ? 'staying' : 'upcoming'
}

export const stageLabel: Record<Stage, string> = {
  cancelled: 'Cancelled',
  past: 'Left',
  arriving: 'Arriving today',
  staying: 'Staying',
  leaving: 'Leaving today',
  upcoming: 'Upcoming',
}

/** The confirmed booking that holds a room on the night that starts on `night`. */
export function bookingOnNight(bookings: Booking[], roomId: number, night: ISODate) {
  return bookings.find(
    (b) =>
      b.room.id === roomId && b.status === 'CONFIRMED' && b.checkIn <= night && night < b.checkOut,
  )
}

export function summarise(rooms: Room[], bookings: Booking[], today: ISODate) {
  const confirmed = bookings.filter((b) => b.status === 'CONFIRMED')
  return {
    arrivals: confirmed.filter((b) => b.checkIn === today),
    departures: confirmed.filter((b) => b.checkOut === today),
    freeTonight: rooms.filter((room) => !bookingOnNight(confirmed, room.id, today)),
  }
}

/** The plain sentence at the top of the Today page. */
export function headline(rooms: Room[], bookings: Booking[], today: ISODate): string {
  if (rooms.length === 0) return 'Add your first room to start taking bookings.'
  const { arrivals, departures, freeTonight } = summarise(rooms, bookings, today)
  const count = (list: Booking[]) => list.reduce((sum, b) => sum + b.guests, 0)
  const coming = count(arrivals)
  const going = count(departures)

  let moves = 'Nobody arrives or leaves today.'
  if (coming) {
    const out = going ? ` and ${going} ${going === 1 ? 'leaves' : 'leave'}` : ''
    moves = `${plural(coming, 'guest')} ${coming === 1 ? 'arrives' : 'arrive'} today${out}.`
  } else if (going) {
    moves = `${plural(going, 'guest')} ${going === 1 ? 'leaves' : 'leave'} today.`
  }

  let free = `${freeTonight.length} rooms are free tonight.`
  if (freeTonight.length === 0) free = 'The house is full tonight.'
  else if (freeTonight.length === rooms.length) free = 'Every room is free tonight.'
  else if (freeTonight.length === 1) free = '1 room is free tonight.'

  return `${moves} ${free}`
}

// ---------- Room chart ----------

/** Guests arrive after midday and leave before it, so the chart can show a
 *  departure and an arrival on the same day without the two bars touching. */
export const ARRIVES_AT = 0.54
export const LEAVES_AT = 0.46

export interface Bar {
  booking: Booking
  /** Position and size, measured in day columns from the left edge. */
  left: number
  width: number
  startsBefore: boolean
  endsAfter: boolean
}

export function barsFor(
  bookings: Booking[],
  roomId: number,
  from: ISODate,
  days: number,
): Bar[] {
  return bookings
    .filter((b) => b.room.id === roomId && b.status === 'CONFIRMED')
    .flatMap((booking) => {
      const start = daysBetween(from, booking.checkIn) + ARRIVES_AT
      const end = daysBetween(from, booking.checkOut) + LEAVES_AT
      if (end <= 0 || start >= days) return []
      const left = Math.max(start, 0)
      return [
        {
          booking,
          left,
          width: Math.min(end, days) - left,
          startsBefore: start < 0,
          endsAfter: end > days,
        },
      ]
    })
}
