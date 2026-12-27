import { useEffect, useState } from 'react'
import { BookingDetails } from './components/BookingDetails'
import { BookingForm, type BookingDraft } from './components/BookingForm'
import { Bookings } from './components/Bookings'
import { Rooms } from './components/Rooms'
import { Today } from './components/Today'
import { longDate, stayDates, todayISO } from './dates'
import { headline } from './stays'
import { useHotel } from './useHotel'
import { routes, useRoute } from './useRoute'

const titles = { today: 'Today', bookings: 'Bookings', rooms: 'Rooms' }

export default function App() {
  const route = useRoute()
  const { data, error, reload } = useHotel()
  const [draft, setDraft] = useState<BookingDraft | null>(null)
  const [openId, setOpenId] = useState<number | null>(null)
  const [message, setMessage] = useState('')
  const today = todayISO()
  const open = data?.bookings.find((b) => b.id === openId)

  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => setMessage(''), 5000)
    return () => window.clearTimeout(timer)
  }, [message])

  function done(text: string) {
    setDraft(null)
    setOpenId(null)
    setMessage(text)
    reload()
  }

  return (
    <>
      <header className="top">
        <div className="wrap">
          <div className="bar-top">
            <a className="brand" href="#/today">
              <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
                <path d="M3 21C3 10 10 3 22 2c-1 12-8 19-19 19Z" fill="#8fd6c8" />
                <path d="M4 20 16 8" stroke="#0f3b45" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <span>Saltleaf Stay</span>
              <em>Demo project</em>
            </a>
            <nav aria-label="Pages">
              {routes.map((r) => (
                <a key={r} href={`#/${r}`} aria-current={route === r ? 'page' : undefined}>
                  {titles[r]}
                </a>
              ))}
            </nav>
            <button type="button" className="button sun new-booking" onClick={() => setDraft({})} disabled={!data}>
              New booking
            </button>
          </div>

          <div className="intro">
            {route === 'today' ? (
              <>
                <p>{longDate(today)}</p>
                <h1>{data ? headline(data.rooms, data.bookings, today) : 'Opening the guest book…'}</h1>
              </>
            ) : (
              <h1>{titles[route]}</h1>
            )}
          </div>
        </div>
      </header>

      <main className="wrap">
        {error && (
          <div className="offline" role="alert">
            <p>
              {error}
              {data && ' What you see may be out of date.'}
            </p>
            <button type="button" className="button small" onClick={() => reload()}>
              Try again
            </button>
          </div>
        )}

        {!data && !error && <div className="panel loading" aria-label="Loading" />}

        {data && route === 'today' && (
          <Today {...data} today={today} onBook={setDraft} onOpen={setOpenId} />
        )}
        {data && route === 'bookings' && (
          <Bookings bookings={data.bookings} today={today} onOpen={setOpenId} />
        )}
        {data && route === 'rooms' && (
          <Rooms
            {...data}
            today={today}
            onBook={setDraft}
            onAdded={(room) => done(`${room.name} added.`)}
          />
        )}
      </main>

      {data && draft && (
        <BookingForm
          rooms={data.rooms}
          draft={draft}
          today={today}
          onClose={() => setDraft(null)}
          onSaved={(b) =>
            done(`Booking saved: ${b.guestName}, ${b.room.name}, ${stayDates(b.checkIn, b.checkOut)}.`)
          }
        />
      )}
      {open && (
        <BookingDetails
          key={open.id}
          booking={open}
          today={today}
          onClose={() => setOpenId(null)}
          onCancelled={(b) => done(`Booking cancelled. ${b.room.name} is free again.`)}
        />
      )}

      <div className="toast" role="status" data-show={Boolean(message) || undefined}>
        {message}
      </div>
    </>
  )
}
