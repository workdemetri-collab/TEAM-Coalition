import {buildIcs, expandAll, type EventDoc} from '@/lib/events'
import {SITE_URL} from '@/lib/site'
import {client} from '@/sanity/lib/client'
import {eventsQuery} from '@/sanity/lib/events'

export const dynamic = 'force-dynamic'

/** Calendar feed people can subscribe to in Outlook, Google Calendar or Apple Calendar. */
export async function GET(req: Request) {
  const only = new URL(req.url).searchParams.get('event')
  const all = (await client.fetch(eventsQuery)) as unknown as EventDoc[]
  const events = only ? all.filter((e) => e.slug === only) : all
  const now = Date.now()
  const day = 24 * 3600 * 1000
  const body = buildIcs(expandAll(events, now - 60 * day, now + 400 * day), SITE_URL)
  return new Response(body, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'inline; filename="team-coalition-calendar.ics"',
      'Cache-Control': 'public, max-age=300, s-maxage=300',
    },
  })
}
