import type {Metadata} from 'next'
import Link from 'next/link'
import {notFound} from 'next/navigation'

import FormClient from '@/app/components/FormClient'
import {expandEvent, formatDay, formatTime, formatWhen, type EventDoc} from '@/lib/events'
import type {PublicForm} from '@/lib/forms'
import {sanityFetch} from '@/sanity/lib/live'
import {eventBySlugQuery} from '@/sanity/lib/events'

type EventPage = EventDoc & {form?: PublicForm | null}

async function load(slug: string) {
  const {data} = await sanityFetch({query: eventBySlugQuery, params: {slug}})
  return (data || null) as unknown as EventPage | null
}

export async function generateMetadata(props: PageProps<'/news/calendar/[slug]'>): Promise<Metadata> {
  const {slug} = await props.params
  const ev = await load(slug)
  if (!ev) return {}
  return {
    title: ev.title,
    description: ev.description?.slice(0, 160),
    alternates: {canonical: `/news/calendar/${slug}`},
  }
}

export default async function EventPageRoute(props: PageProps<'/news/calendar/[slug]'>) {
  const {slug} = await props.params
  const ev = await load(slug)
  if (!ev) notFound()

  const now = Date.now()
  const upcoming = expandEvent(ev, now - 3 * 3600 * 1000, now + 400 * 24 * 3600 * 1000).slice(0, 24)
  const past = upcoming.length === 0 ? expandEvent(ev, 0, now).slice(-1) : []
  const next = upcoming[0]
  const form = ev.form && ev.form.fields?.length ? ev.form : null

  return (
    <>
      <div className="pagehead">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link> / <Link href="/news">News</Link> / <Link href="/news/calendar">Calendar</Link>
          </nav>
          <h1>{ev.title}</h1>
          {ev.category && <p className="lead">{ev.category}</p>}
        </div>
      </div>
      <div className="wrap cal-event" style={{paddingBottom: 48}}>
        <div className="cal-event-main">
          {next ? (
            <p className="cal-next">
              <strong>Next:</strong> {formatWhen(next)}
            </p>
          ) : past[0] ? (
            <p className="cal-next">
              <strong>This event has passed:</strong> {formatWhen(past[0])}
            </p>
          ) : null}
          <div className="cal-actions">
            {ev.meetingUrl && (
              <a className="btn" href={ev.meetingUrl} rel="noopener">
                Join online
              </a>
            )}
            {ev.registrationUrl && (
              <a className="btn gold" href={ev.registrationUrl} rel="noopener">
                Register
              </a>
            )}
            <a className="btn alt" href={`/news/calendar/feed.ics?event=${encodeURIComponent(ev.slug)}`}>
              Add to my calendar
            </a>
          </div>
          {ev.location && (
            <p>
              <strong>Where:</strong> {ev.location}
            </p>
          )}
          {ev.description && ev.description.split(/\n{2,}/).map((para, i) => <p key={i}>{para}</p>)}

          {form && (
            <section id="signup" className="cal-signup">
              <h2>{form.title}</h2>
              <FormClient form={form} defaultEventId={ev._id} />
            </section>
          )}
        </div>

        {upcoming.length > 1 && (
          <aside className="cal-dates" aria-label="Upcoming dates">
            <h2>Upcoming dates</h2>
            <ul>
              {upcoming.map((o) => (
                <li key={o.id}>
                  <strong>{formatDay(o.start)}</strong>
                  {!ev.allDay && <span> {formatTime(o.start)} ET</span>}
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>
    </>
  )
}
