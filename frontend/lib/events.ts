// Calendar events: repeat rules, dates in Eastern Time, and the calendar feed.
// No outside packages. Repeating events keep the same clock time all year (daylight saving is handled).

export const EVENT_TZ = 'America/New_York'

export type EventDoc = {
  _id: string
  title: string
  slug: string
  category?: string
  start: string
  end?: string
  allDay?: boolean
  location?: string
  meetingUrl?: string
  description?: string
  repeat?: {frequency?: 'none' | 'daily' | 'weekly' | 'monthlyDate' | 'monthlyWeekday'; interval?: number; until?: string}
  extraDates?: string[]
  skipDates?: string[]
  registrationUrl?: string
  hasForm?: boolean
}

export type Occurrence = {
  /** Unique per event and start time. */
  id: string
  event: EventDoc
  /** Milliseconds since 1970 (UTC). */
  start: number
  end: number | null
}

const pad = (n: number) => String(n).padStart(2, '0')

type Parts = {y: number; m: number; d: number; h: number; mi: number}

const partsFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: EVENT_TZ,
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
})

/** The date and clock time in Eastern Time for a moment. */
export function etParts(ms: number): Parts {
  const p = partsFormat.formatToParts(new Date(ms))
  const get = (t: string) => Number(p.find((x) => x.type === t)?.value)
  return {y: get('year'), m: get('month'), d: get('day'), h: get('hour') % 24, mi: get('minute')}
}

function offsetAt(ms: number): number {
  const p = etParts(ms)
  return Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi) - Math.floor(ms / 60000) * 60000
}

/** The moment when the clocks in Eastern Time show this date and time. Days may overflow (day 35 = next month). */
export function etToInstant(y: number, m: number, d: number, h: number, mi: number): number {
  const guess = Date.UTC(y, m - 1, d, h, mi)
  const first = offsetAt(guess)
  let t = guess - first
  const second = offsetAt(t)
  if (second !== first) t = guess - second
  return t
}

const daysIn = (y: number, m0: number) => new Date(Date.UTC(y, m0 + 1, 0)).getUTCDate()
const weekdayOf = (y: number, m0: number, d: number) => new Date(Date.UTC(y, m0, d)).getUTCDay()

/** All times a single event happens between two moments. */
export function expandEvent(ev: EventDoc, fromMs: number, toMs: number): Occurrence[] {
  const startMs = Date.parse(ev.start)
  if (Number.isNaN(startMs)) return []
  const base = etParts(startMs)
  const length = ev.end ? Math.max(0, Date.parse(ev.end) - startMs) : 0
  const skip = new Set(ev.skipDates || [])
  const seen = new Set<number>()
  const out: Occurrence[] = []

  const push = (ms: number) => {
    if (Number.isNaN(ms) || ms < fromMs || ms > toMs || seen.has(ms)) return
    const p = etParts(ms)
    if (skip.has(`${p.y}-${pad(p.m)}-${pad(p.d)}`)) return
    seen.add(ms)
    out.push({id: `${ev._id}:${ms}`, event: ev, start: ms, end: length ? ms + length : null})
  }

  const freq = ev.repeat?.frequency || 'none'
  const step = Math.max(1, Math.floor(ev.repeat?.interval || 1))
  if (freq === 'none') {
    push(startMs)
  } else {
    let limit = toMs
    if (ev.repeat?.until) {
      const [uy, um, ud] = ev.repeat.until.split('-').map(Number)
      if (uy && um && ud) limit = Math.min(limit, etToInstant(uy, um, ud, 23, 59))
    }
    const nth = Math.ceil(base.d / 7)
    const isLast = base.d + 7 > daysIn(base.y, base.m - 1)
    const wd = weekdayOf(base.y, base.m - 1, base.d)
    for (let k = 0; k < 3000; k++) {
      let ms: number
      if (freq === 'daily') {
        ms = etToInstant(base.y, base.m, base.d + k * step, base.h, base.mi)
      } else if (freq === 'weekly') {
        ms = etToInstant(base.y, base.m, base.d + 7 * k * step, base.h, base.mi)
      } else {
        const idx = base.m - 1 + k * step
        const y = base.y + Math.floor(idx / 12)
        const m0 = idx % 12
        const dim = daysIn(y, m0)
        let day: number
        if (freq === 'monthlyDate') {
          if (base.d > dim) continue // for example the 31st in a 30-day month
          day = base.d
        } else if (isLast) {
          day = dim - ((weekdayOf(y, m0, dim) - wd + 7) % 7)
        } else {
          day = 1 + ((wd - weekdayOf(y, m0, 1) + 7) % 7) + (nth - 1) * 7
          if (day > dim) continue
        }
        ms = etToInstant(y, m0 + 1, day, base.h, base.mi)
      }
      if (ms > limit) break
      push(ms)
    }
  }

  for (const extra of ev.extraDates || []) push(Date.parse(extra))
  return out.sort((a, b) => a.start - b.start)
}

export function expandAll(events: EventDoc[], fromMs: number, toMs: number): Occurrence[] {
  return events.flatMap((e) => expandEvent(e, fromMs, toMs)).sort((a, b) => a.start - b.start || a.event.title.localeCompare(b.event.title))
}

// ---------- formatting (always Eastern Time) ----------
const dayFmt = new Intl.DateTimeFormat('en-US', {timeZone: EVENT_TZ, weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'})
const timeFmt = new Intl.DateTimeFormat('en-US', {timeZone: EVENT_TZ, hour: 'numeric', minute: '2-digit'})
const monthFmt = new Intl.DateTimeFormat('en-US', {timeZone: EVENT_TZ, month: 'long', year: 'numeric'})

export const formatDay = (ms: number) => dayFmt.format(new Date(ms))
export const formatTime = (ms: number) => timeFmt.format(new Date(ms))
export const formatMonth = (ms: number) => monthFmt.format(new Date(ms))
export const dayKey = (ms: number) => {
  const p = etParts(ms)
  return `${p.y}-${pad(p.m)}-${pad(p.d)}`
}

/** "Tue, Jan 12, 2027, 9:00 AM ET" (or without the time for all-day events). */
export function formatWhen(o: Occurrence): string {
  if (o.event.allDay) return formatDay(o.start)
  const end = o.end && dayKey(o.end) === dayKey(o.start) ? ` – ${formatTime(o.end)}` : ''
  return `${formatDay(o.start)}, ${formatTime(o.start)}${end} ET`
}

// ---------- month grid ----------
export type Cell = {key: string; y: number; m: number; d: number; inMonth: boolean}

/** Weeks (Sunday first) covering a month. month is 1-12. */
export function monthGrid(year: number, month: number): Cell[][] {
  const first = weekdayOf(year, month - 1, 1)
  const total = Math.ceil((first + daysIn(year, month - 1)) / 7) * 7
  const weeks: Cell[][] = []
  for (let i = 0; i < total; i++) {
    const t = new Date(Date.UTC(year, month - 1, 1 - first + i))
    const cell: Cell = {
      y: t.getUTCFullYear(),
      m: t.getUTCMonth() + 1,
      d: t.getUTCDate(),
      key: `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`,
      inMonth: t.getUTCMonth() + 1 === month,
    }
    if (i % 7 === 0) weeks.push([])
    weeks[weeks.length - 1].push(cell)
  }
  return weeks
}

export function monthRange(year: number, month: number): {from: number; to: number} {
  const weeks = monthGrid(year, month)
  const first = weeks[0][0]
  const last = weeks[weeks.length - 1][6]
  return {from: etToInstant(first.y, first.m, first.d, 0, 0), to: etToInstant(last.y, last.m, last.d, 23, 59)}
}

export const monthParam = (year: number, month: number) => `${year}-${pad(month)}`

// ---------- calendar feed (.ics) ----------
const icsEscape = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
const icsTime = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
const icsDate = (ms: number) => dayKey(ms).replace(/-/g, '')
// Lines longer than 75 bytes must be folded.
const fold = (line: string) => line.match(/.{1,70}/gu)?.join('\r\n ') || line

export function buildIcs(occurrences: Occurrence[], siteUrl: string, now = Date.now()): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//TEAM Coalition//Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:TEAM Coalition Calendar',
    `X-WR-TIMEZONE:${EVENT_TZ}`,
  ]
  for (const o of occurrences) {
    const e = o.event
    const page = `${siteUrl}/news/calendar/${e.slug}`
    const description = [e.description, e.meetingUrl ? `Join: ${e.meetingUrl}` : '', `More info: ${page}`].filter(Boolean).join('\n\n')
    lines.push('BEGIN:VEVENT', `UID:${o.id.replace(/[^\w:-]/g, '')}@teamcoalition.org`, `DTSTAMP:${icsTime(now)}`)
    if (e.allDay) {
      lines.push(`DTSTART;VALUE=DATE:${icsDate(o.start)}`)
    } else {
      lines.push(`DTSTART:${icsTime(o.start)}`, `DTEND:${icsTime(o.end ?? o.start + 60 * 60 * 1000)}`)
    }
    lines.push(`SUMMARY:${icsEscape(e.title)}`, `DESCRIPTION:${icsEscape(description)}`, `URL:${page}`)
    if (e.location) lines.push(`LOCATION:${icsEscape(e.location)}`)
    if (e.category) lines.push(`CATEGORIES:${icsEscape(e.category)}`)
    lines.push('END:VEVENT')
  }
  lines.push('END:VCALENDAR')
  return lines.map(fold).join('\r\n') + '\r\n'
}
