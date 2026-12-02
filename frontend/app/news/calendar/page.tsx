import type {Metadata} from 'next'
import Link from 'next/link'
import type {ReactNode} from 'react'

import {
  dayKey,
  etParts,
  etToInstant,
  expandAll,
  formatDay,
  formatMonth,
  formatTime,
  monthGrid,
  monthParam,
  monthRange,
  type EventDoc,
  type Occurrence,
} from '@/lib/events'
import {SITE_URL} from '@/lib/site'
import {sanityFetch} from '@/sanity/lib/live'
import {eventsQuery} from '@/sanity/lib/events'

export const metadata: Metadata = {
  title: 'Calendar',
  description: 'Meetings, trainings and awareness days from TEAM Coalition.',
  alternates: {canonical: '/news/calendar'},
}

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || ''
const DAY = 24 * 3600 * 1000
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const catClass = (c?: string) => `cat-${(c || 'other').toLowerCase().replace(/[^a-z]+/g, '-')}`

export default async function CalendarPage(props: PageProps<'/news/calendar'>) {
  const sp = await props.searchParams
  const q = first(sp.q).trim().slice(0, 80)
  const cat = first(sp.cat)
  const now = Date.now()
  const today = etParts(now)
  const todayKey = dayKey(now)

  const m = /^(\d{4})-(\d{2})$/.exec(first(sp.month))
  let year = m ? Number(m[1]) : today.y
  let month = m ? Number(m[2]) : today.m
  if (month < 1 || month > 12 || year < 2000 || year > 2100) {
    year = today.y
    month = today.m
  }
  const view = q || first(sp.view) === 'list' ? 'list' : 'month'

  const {data} = await sanityFetch({query: eventsQuery})
  const events = ((data || []) as unknown as EventDoc[]).filter((e) => !cat || e.category === cat)
  const categories = [...new Set(((data || []) as unknown as EventDoc[]).map((e) => e.category).filter(Boolean))] as string[]

  const href = (over: {view?: string; month?: string; cat?: string; q?: string}) => {
    const p = new URLSearchParams()
    const v = over.view ?? view
    const c = over.cat ?? cat
    const mo = over.month ?? (v === 'month' && m ? monthParam(year, month) : undefined)
    if (v === 'list') p.set('view', 'list')
    if (mo) p.set('month', mo)
    if (c) p.set('cat', c)
    if (over.q ?? q) p.set('q', over.q ?? q)
    const s = p.toString()
    return `/news/calendar${s ? `?${s}` : ''}`
  }

  const feedUrl = `${SITE_URL}/news/calendar/feed.ics`
  const webcal = feedUrl.replace(/^https?:/, 'webcal:')

  // ---------- list ----------
  let listBody: ReactNode = null
  if (view === 'list') {
    const startOfToday = etToInstant(today.y, today.m, today.d, 0, 0)
    const from = q ? startOfToday - 365 * DAY : startOfToday
    const needle = q.toLowerCase()
    const occ = expandAll(events, from, startOfToday + 365 * DAY).filter(
      (o) =>
        !needle ||
        [o.event.title, o.event.description, o.event.location, o.event.category].some((t) => t?.toLowerCase().includes(needle)),
    )
    const byMonth = new Map<string, Occurrence[]>()
    for (const o of occ) {
      const key = formatMonth(o.start)
      byMonth.set(key, [...(byMonth.get(key) || []), o])
    }
    listBody =
      occ.length === 0 ? (
        <p>{q ? `No events match “${q}”.` : 'No upcoming events right now. Check back soon.'}</p>
      ) : (
        [...byMonth.entries()].map(([label, items]) => (
          <section key={label} className="cal-listmonth">
            <h2>{label}</h2>
            <ul className="cal-list">
              {items.map((o) => (
                <li key={o.id} className={catClass(o.event.category)}>
                  <div className="cal-when">
                    <strong>{formatDay(o.start)}</strong>
                    <span>{o.event.allDay ? 'All day' : `${formatTime(o.start)}${o.end ? ` – ${formatTime(o.end)}` : ''} ET`}</span>
                  </div>
                  <div className="cal-what">
                    <h3>
                      <Link href={`/news/calendar/${o.event.slug}`}>{o.event.title}</Link>
                    </h3>
                    {o.event.category && <span className="cal-tag">{o.event.category}</span>}
                    {o.event.location && <p className="cal-loc">{o.event.location}</p>}
                  </div>
                  {o.event.meetingUrl && (
                    <a className="btn alt" href={o.event.meetingUrl} rel="noopener">
                      Join online
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))
      )
  }

  // ---------- month ----------
  let monthBody: ReactNode = null
  if (view === 'month') {
    const {from, to} = monthRange(year, month)
    const occ = expandAll(events, from, to)
    const byDay = new Map<string, Occurrence[]>()
    for (const o of occ) byDay.set(dayKey(o.start), [...(byDay.get(dayKey(o.start)) || []), o])
    const prev = month === 1 ? monthParam(year - 1, 12) : monthParam(year, month - 1)
    const next = month === 12 ? monthParam(year + 1, 1) : monthParam(year, month + 1)
    const label = formatMonth(Date.UTC(year, month - 1, 15, 12))
    monthBody = (
      <>
        <div className="cal-nav">
          <Link className="btn alt" href={href({month: prev})} aria-label="Previous month">
            ‹
          </Link>
          <h2>{label}</h2>
          <Link className="btn alt" href={href({month: next})} aria-label="Next month">
            ›
          </Link>
          <Link className="btn alt" href={href({month: monthParam(today.y, today.m)})}>
            This month
          </Link>
        </div>
        <div className="cal-grid" role="grid" aria-label={label}>
          {WEEKDAYS.map((d) => (
            <div key={d} className="cal-head" role="columnheader">
              {d.slice(0, 3)}
            </div>
          ))}
          {monthGrid(year, month)
            .flat()
            .map((c) => {
              const list = byDay.get(c.key) || []
              const wd = WEEKDAYS[new Date(Date.UTC(c.y, c.m - 1, c.d)).getUTCDay()]
              return (
                <div
                  key={c.key}
                  role="gridcell"
                  className={`cal-day${c.inMonth ? '' : ' out'}${c.key === todayKey ? ' today' : ''}${list.length ? ' has' : ''}`}
                >
                  <span className="cal-num">
                    {c.d}
                    <span className="cal-dow">
                      {' '}
                      {wd}
                    </span>
                  </span>
                  {list.map((o) => (
                    <Link key={o.id} href={`/news/calendar/${o.event.slug}`} className={`cal-ev ${catClass(o.event.category)}`}>
                      {!o.event.allDay && <span className="cal-time">{formatTime(o.start).replace(' ', '').toLowerCase()}</span>} {o.event.title}
                    </Link>
                  ))}
                </div>
              )
            })}
        </div>
        {occ.length === 0 && <p className="cal-none">No events this month.</p>}
      </>
    )
  }

  return (
    <>
      <div className="pagehead">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link> / <Link href="/news">News</Link>
          </nav>
          <h1>Calendar</h1>
          <p className="lead">Meetings, trainings and awareness days. All times are Eastern Time.</p>
        </div>
      </div>
      <div className="wrap cal" style={{paddingBottom: 48}}>
        <div className="tools">
          <form className="cal-search" action="/news/calendar" role="search">
            <input type="hidden" name="view" value="list" />
            {cat && <input type="hidden" name="cat" value={cat} />}
            <input className="field" type="search" name="q" defaultValue={q} placeholder="Search for events" aria-label="Search for events" />
            <button className="btn" type="submit">
              Find events
            </button>
          </form>
          <div className="cal-bar">
            <div className="chips">
              <Link href={href({view: 'month', q: ''})} className={view === 'month' ? 'on' : ''}>
                Month
              </Link>
              <Link href={href({view: 'list'})} className={view === 'list' ? 'on' : ''}>
                List
              </Link>
            </div>
            {categories.length > 1 && (
              <div className="chips">
                <Link href={href({cat: ''})} className={cat ? '' : 'on'}>
                  All types
                </Link>
                {categories.map((c) => (
                  <Link key={c} href={href({cat: c})} className={cat === c ? 'on' : ''}>
                    {c}
                  </Link>
                ))}
              </div>
            )}
            <details className="cal-sub">
              <summary className="btn alt">Subscribe to calendar</summary>
              <ul>
                <li>
                  <a href={`https://outlook.office.com/calendar/0/addfromweb?url=${encodeURIComponent(feedUrl)}&name=${encodeURIComponent('TEAM Coalition')}`} rel="noopener">
                    Outlook (work or school)
                  </a>
                </li>
                <li>
                  <a href={`https://calendar.google.com/calendar/u/0/r?cid=${encodeURIComponent(webcal)}`} rel="noopener">
                    Google Calendar
                  </a>
                </li>
                <li>
                  <a href={webcal}>Apple Calendar or other app</a>
                </li>
                <li>
                  <a href="/news/calendar/feed.ics">Download .ics file</a>
                </li>
              </ul>
            </details>
          </div>
        </div>
        {monthBody}
        {listBody}
      </div>
    </>
  )
}
