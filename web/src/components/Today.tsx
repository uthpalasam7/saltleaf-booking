import { money, plural, shortDate, stayDates } from '../dates'
import { summarise } from '../stays'
import type { Booking, ISODate, Room } from '../types'
import type { BookingDraft } from './BookingForm'
import { RoomChart } from './RoomChart'

export function Today({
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
  const { arrivals, departures, freeTonight } = summarise(rooms, bookings, today)

  const guestRow = (b: Booking, detail: string) => (
    <li key={b.id}>
      <button type="button" className="row-button" onClick={() => onOpen(b.id)}>
        <strong>{b.guestName}</strong>
        <span>{detail}</span>
      </button>
    </li>
  )

  return (
    <>
      <RoomChart rooms={rooms} bookings={bookings} today={today} onBook={onBook} onOpen={onOpen} />

      <div className="day-lists">
        <section aria-labelledby="arriving">
          <h2 id="arriving" data-stage="arriving">
            Arriving today
          </h2>
          {arrivals.length ? (
            <ul>
              {arrivals.map((b) =>
                guestRow(b, `${b.room.name}, ${plural(b.guests, 'guest')}, until ${shortDate(b.checkOut)}`),
              )}
            </ul>
          ) : (
            <p className="empty">No arrivals today.</p>
          )}
        </section>

        <section aria-labelledby="leaving">
          <h2 id="leaving" data-stage="leaving">
            Leaving today
          </h2>
          {departures.length ? (
            <ul>
              {departures.map((b) =>
                guestRow(b, `${b.room.name}, stayed ${stayDates(b.checkIn, b.checkOut)}`),
              )}
            </ul>
          ) : (
            <p className="empty">No departures today.</p>
          )}
        </section>

        <section aria-labelledby="free">
          <h2 id="free" data-stage="free">
            Free tonight
          </h2>
          {freeTonight.length ? (
            <ul>
              {freeTonight.map((room) => (
                <li key={room.id} className="free-row">
                  <div>
                    <strong>{room.name}</strong>
                    <span>
                      Sleeps {room.capacity}, {money(room.pricePerNight)} a night
                    </span>
                  </div>
                  <button
                    type="button"
                    className="button small"
                    onClick={() => onBook({ roomId: room.id, checkIn: today })}
                  >
                    Book
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty">Every room is taken tonight.</p>
          )}
        </section>
      </div>
    </>
  )
}
