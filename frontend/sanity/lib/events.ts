import {defineQuery} from 'next-sanity'

const EVENT_FIELDS = `_id, title, "slug": slug.current, category, start, end, allDay, location, meetingUrl, description, repeat, extraDates, skipDates, registrationUrl, "hasForm": defined(registrationForm)`

/** Every event. Repeats are worked out in lib/events.ts. */
export const eventsQuery = defineQuery(`*[_type == "event" && defined(start) && defined(slug.current)]{${EVENT_FIELDS}}`)

export const eventBySlugQuery = defineQuery(
  `*[_type == "event" && slug.current == $slug][0]{${EVENT_FIELDS}, "form": registrationForm->{_id, title, intro, submitLabel, layout, nextLabel, brandColor, accentColor, banner{asset->{url}}, footerLinks, fields}}`,
)

export const eventByIdQuery = defineQuery(`*[_type == "event" && _id == $id][0]{${EVENT_FIELDS}}`)
