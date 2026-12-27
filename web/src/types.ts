/** A calendar day as the service sends it: "2026-12-27". */
export type ISODate = string

export interface Room {
  id: number
  name: string
  capacity: number
  pricePerNight: number
}

export interface Booking {
  id: number
  room: Room
  guestName: string
  guests: number
  checkIn: ISODate
  checkOut: ISODate
  totalPrice: number
  status: 'CONFIRMED' | 'CANCELLED'
}

export interface NewBooking {
  roomId: number
  guestName: string
  guests: number
  checkIn: ISODate
  checkOut: ISODate
}

export interface NewRoom {
  name: string
  capacity: number
  pricePerNight: number
}
