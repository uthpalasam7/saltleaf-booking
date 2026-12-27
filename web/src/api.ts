import type { Booking, ISODate, NewBooking, NewRoom, Room } from './types'

export const UNREACHABLE =
  "Can't reach the booking service. Start BookingApplication, then try again."

export class ApiError extends Error {
  status: number
  fields: Record<string, string>

  constructor(status: number, message: string, fields: Record<string, string> = {}) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      ...init,
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    })
  } catch {
    throw new ApiError(0, UNREACHABLE)
  }

  // The service answers errors as "problem details": { detail, fields? }
  const body = await response.json().catch(() => null)
  if (!response.ok) {
    if (!body?.detail && response.status >= 500) throw new ApiError(0, UNREACHABLE)
    throw new ApiError(
      response.status,
      body?.detail ?? `The request failed (${response.status}).`,
      body?.fields,
    )
  }
  if (body === null) throw new ApiError(0, UNREACHABLE)
  return body as T
}

export const api = {
  rooms: () => request<Room[]>('/rooms'),
  freeRooms: (checkIn: ISODate, checkOut: ISODate) =>
    request<Room[]>(`/rooms/available?${new URLSearchParams({ checkIn, checkOut })}`),
  addRoom: (room: NewRoom) =>
    request<Room>('/rooms', { method: 'POST', body: JSON.stringify(room) }),
  bookings: () => request<Booking[]>('/bookings'),
  book: (booking: NewBooking) =>
    request<Booking>('/bookings', { method: 'POST', body: JSON.stringify(booking) }),
  cancel: (id: number) => request<Booking>(`/bookings/${id}/cancel`, { method: 'POST' }),
}
