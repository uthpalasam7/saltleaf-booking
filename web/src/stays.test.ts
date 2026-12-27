import { describe, expect, it } from 'vitest'
import { barsFor, headline, stageOf, summarise } from './stays'
import type { Booking, Room } from './types'

const garden: Room = { id: 1, name: 'Garden Room', capacity: 2, pricePerNight: 35 }
const sea: Room = { id: 2, name: 'Sea View Room', capacity: 2, pricePerNight: 55 }
const today = '2026-12-27'

function stay(id: number, checkIn: string, checkOut: string, room = garden): Booking {
  return {
    id, room, checkIn, checkOut, guestName: `Guest ${id}`, guests: 2,
    totalPrice: 70, status: 'CONFIRMED',
  }
}

describe('stageOf', () => {
  it('places a booking relative to today', () => {
    expect(stageOf(stay(1, '2026-12-27', '2026-12-29'), today)).toBe('arriving')
    expect(stageOf(stay(2, '2026-12-25', '2026-12-27'), today)).toBe('leaving')
    expect(stageOf(stay(3, '2026-12-26', '2026-12-28'), today)).toBe('staying')
    expect(stageOf(stay(4, '2026-12-28', '2026-12-29'), today)).toBe('upcoming')
    expect(stageOf(stay(5, '2026-12-20', '2026-12-22'), today)).toBe('past')
    expect(stageOf({ ...stay(6, today, '2026-12-29'), status: 'CANCELLED' }, today)).toBe('cancelled')
  })
})

describe('today', () => {
  it('counts a room as free on the day its guest leaves', () => {
    const { freeTonight, departures } = summarise([garden], [stay(1, '2026-12-25', today)], today)
    expect(departures).toHaveLength(1)
    expect(freeTonight).toEqual([garden])
  })

  it('says what is happening in one sentence', () => {
    const rooms = [garden, sea]
    expect(headline(rooms, [stay(1, today, '2026-12-29')], today)).toBe(
      '2 guests arrive today. 1 room is free tonight.',
    )
    expect(headline(rooms, [stay(1, today, '2026-12-29'), stay(2, '2026-12-25', today, sea)], today)).toBe(
      '2 guests arrive today and 2 leave. 1 room is free tonight.',
    )
    expect(headline(rooms, [], today)).toBe(
      'Nobody arrives or leaves today. Every room is free tonight.',
    )
  })
})

describe('room chart', () => {
  it('leaves a gap between a departure and an arrival on the same day', () => {
    const [first, second] = barsFor(
      [stay(1, '2026-12-27', '2026-12-29'), stay(2, '2026-12-29', '2026-12-31')],
      garden.id, today, 14,
    )
    expect(first.left + first.width).toBeLessThan(second.left)
  })

  it('cuts a stay that runs past either edge', () => {
    const [bar] = barsFor([stay(1, '2026-12-20', '2027-02-01')], garden.id, today, 14)
    expect(bar).toMatchObject({ left: 0, width: 14, startsBefore: true, endsAfter: true })
  })

  it('ignores cancelled stays and other rooms', () => {
    const cancelled: Booking = { ...stay(1, today, '2026-12-29'), status: 'CANCELLED' }
    expect(barsFor([cancelled, stay(2, today, '2026-12-29', sea)], garden.id, today, 14)).toEqual([])
  })
})
