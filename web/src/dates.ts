import type { ISODate } from './types'

// Days are plain "YYYY-MM-DD" values. All arithmetic is done in UTC, so a
// time zone or a clock change can never move a booking to another day.
const DAY = 86_400_000

function toUtc(date: ISODate): number {
  const [year, month, day] = date.split('-').map(Number)
  return Date.UTC(year, month - 1, day)
}

/** Today on this computer's calendar. */
export function todayISO(now: Date = new Date()): ISODate {
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

export function addDays(date: ISODate, days: number): ISODate {
  return new Date(toUtc(date) + days * DAY).toISOString().slice(0, 10)
}

export function daysBetween(from: ISODate, to: ISODate): number {
  return Math.round((toUtc(to) - toUtc(from)) / DAY)
}

function part(date: ISODate, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(toUtc(date))
}

export const dayOfMonth = (date: ISODate) => part(date, { day: 'numeric' })
export const weekdayShort = (date: ISODate) => part(date, { weekday: 'short' })
export const monthShort = (date: ISODate) => part(date, { month: 'short' }).slice(0, 3)
export const isWeekend = (date: ISODate) => [0, 6].includes(new Date(toUtc(date)).getUTCDay())

/** "27 Dec" */
export const shortDate = (date: ISODate) => `${dayOfMonth(date)} ${monthShort(date)}`

/** "Sunday 27 December" */
export const longDate = (date: ISODate) =>
  `${part(date, { weekday: 'long' })} ${dayOfMonth(date)} ${part(date, { month: 'long' })}`

/** "27 to 29 Dec", or "30 Dec to 2 Jan" across months. */
export function stayDates(checkIn: ISODate, checkOut: ISODate): string {
  const sameMonth = checkIn.slice(0, 7) === checkOut.slice(0, 7)
  return `${sameMonth ? dayOfMonth(checkIn) : shortDate(checkIn)} to ${shortDate(checkOut)}`
}

export const plural = (count: number, word: string, many = `${word}s`) =>
  `${count} ${count === 1 ? word : many}`

export const money = (amount: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    trailingZeroDisplay: 'stripIfInteger',
  }).format(amount)
