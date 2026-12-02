import {NextResponse} from 'next/server'

import {expandEvent, formatWhen, type EventDoc} from '@/lib/events'
import {client} from '@/sanity/lib/client'
import {eventByIdQuery} from '@/sanity/lib/events'

export const dynamic = 'force-dynamic'

/** Upcoming dates of one event, for the "Choose a session date" form question. */
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get('event') || ''
  if (!/^[\w.-]{1,80}$/.test(id)) return NextResponse.json({dates: []}, {status: 400})
  const ev = (await client.fetch(eventByIdQuery, {id})) as unknown as EventDoc | null
  if (!ev) return NextResponse.json({dates: []})
  const now = Date.now()
  const dates = expandEvent(ev, now, now + 400 * 24 * 3600 * 1000)
    .slice(0, 60)
    .map((o) => ({value: String(o.start), label: formatWhen(o)}))
  return NextResponse.json({title: ev.title, dates})
}
