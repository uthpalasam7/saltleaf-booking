import { useState, type CSSProperties } from 'react'
import {
  addDays, dayOfMonth, daysBetween, isWeekend, longDate, monthShort, plural, shortDate, weekdayShort,
} from '../dates'
import { barsFor, bookingOnNight, stageLabel, stageOf } from '../stays'
import type { Booking, ISODate, Room } from '../types'
import type { BookingDraft } from './BookingForm'

const DAYS = 14

/** Two weeks of the house: rooms down the side, days across, one bar per stay. */
export function RoomChart({
  rooms,
  bookings,
  today,
  onBook,
  onOpen,
}: {
  rooms: Room[]
  bookings: Booking[]
  today: ISODate
  onBook: (draft: BookingDraft) => void
  onOpen: (id: number) => void
}) {
  const [week, setWeek] = useState(0)
  // Start at yesterday, so guests leaving today are still in view.
  const from = addDays(today, week * 7 - 1)
  const days = Array.from({ length: DAYS }, (_, i) => addDays(from, i))

  return (
    <section className="chart-panel" aria-labelledby="chart-title">
      <div className="chart-head">
        <h2 id="chart-title">Room chart</h2>
        <p className="chart-range">
          {shortDate(days[0])} to {shortDate(days[DAYS - 1])}
        </p>
        <div className="chart-nav">
          <button type="button" className="button small" onClick={() => setWeek(week - 1)}>
            Earlier
          </button>
          <button type="button" className="button small" onClick={() => setWeek(0)} disabled={week === 0}>
            This week
          </button>
          <button type="button" className="button small" onClick={() => setWeek(week + 1)}>
            Later
          </button>
        </div>
      </div>

      <div className="chart-scroll">
        <div className="chart" style={{ '--days': DAYS } as CSSProperties}>
          <div className="chart-row chart-dates" aria-hidden="true">
            <div className="chart-room" />
            {days.map((day, i) => (
              <div
                key={day}
                className="chart-date"
                data-today={day === today || undefined}
                data-weekend={isWeekend(day) || undefined}
              >
                <span>{day === today ? 'Today' : weekdayShort(day)}</span>
                <b>{dayOfMonth(day)}</b>
                <small>{i === 0 || dayOfMonth(day) === '1' ? monthShort(day) : ''}</small>
              </div>
            ))}
          </div>

          {rooms.map((room) => (
            <div className="chart-row" key={room.id}>
              <div className="chart-room">
                <strong>{room.name}</strong>
                <span>Sleeps {room.capacity}</span>
              </div>
              <div className="chart-track">
                {days.map((day) => {
                  const open = day >= today && !bookingOnNight(bookings, room.id, day)
                  return (
                    <button
                      type="button"
                      key={day}
                      className="chart-cell"
                      data-today={day === today || undefined}
                      data-weekend={isWeekend(day) || undefined}
                      disabled={!open}
                      aria-label={`Book ${room.name} from ${longDate(day)}`}
                      onClick={() => onBook({ roomId: room.id, checkIn: day })}
                    />
                  )
                })}
                {barsFor(bookings, room.id, from, DAYS).map(({ booking, left, width, startsBefore, endsAfter }) => {
                  const stage = stageOf(booking, today)
                  const nights = plural(daysBetween(booking.checkIn, booking.checkOut), 'night')
                  return (
                    <button
                      type="button"
                      key={booking.id}
                      className="bar"
                      data-stage={stage}
                      data-cut-left={startsBefore || undefined}
                      data-cut-right={endsAfter || undefined}
                      style={{ left: `${(left / DAYS) * 100}%`, width: `${(width / DAYS) * 100}%` }}
                      title={`${booking.guestName}, ${nights}. ${stageLabel[stage]}`}
                      onClick={() => onOpen(booking.id)}
                    >
                      <span>
                        {/* A short bar shows the first name, so it is not cut off mid-word. */}
                        <span className="name-full">{booking.guestName}</span>
                        <span className="name-first">{booking.guestName.split(' ')[0]}</span>
                      </span>
                      <small>{nights}</small>
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <ul className="legend" aria-label="Colours on the chart">
        <li data-stage="arriving">Arriving today</li>
        <li data-stage="staying">Staying</li>
        <li data-stage="leaving">Leaving today</li>
        <li data-stage="upcoming">Upcoming</li>
        <li data-stage="past">Left</li>
      </ul>
    </section>
  )
}
