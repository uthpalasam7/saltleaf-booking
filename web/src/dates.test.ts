import { describe, expect, it } from 'vitest'
import { addDays, daysBetween, longDate, money, stayDates, todayISO } from './dates'

describe('dates', () => {
  it('adds days across months and years', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02')
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28')
  })

  it('counts nights', () => {
    expect(daysBetween('2026-12-27', '2026-12-29')).toBe(2)
  })

  it('uses the local calendar day for today', () => {
    expect(todayISO(new Date(2026, 11, 27, 0, 5))).toBe('2026-12-27')
    expect(todayISO(new Date(2026, 11, 27, 23, 55))).toBe('2026-12-27')
  })

  it('writes dates in plain words', () => {
    expect(longDate('2026-12-27')).toBe('Sunday 27 December')
    expect(stayDates('2026-12-27', '2026-12-29')).toBe('27 to 29 Dec')
    expect(stayDates('2026-12-30', '2027-01-02')).toBe('30 Dec to 2 Jan')
  })

  it('shows cents only when there are some', () => {
    expect(money(35)).toBe('$35')
    expect(money(22.5)).toBe('$22.50')
  })
})
