import {defineArrayMember, defineField, defineType} from 'sanity'
import {CalendarIcon} from '@sanity/icons'

/**
 * An event on the public calendar (News → Calendar).
 * Meetings that repeat (for example "first Tuesday of every month") are entered once with "Repeat".
 * Schedules that are not a pattern (for example IDP sessions on hand-picked days) use "Extra dates".
 * Times are in Eastern Time.
 */
export const event = defineType({
  name: 'event',
  title: 'Event',
  type: 'document',
  icon: CalendarIcon,
  groups: [
    {name: 'when', title: 'When', default: true},
    {name: 'details', title: 'Details'},
    {name: 'signup', title: 'Sign-up'},
  ],
  fields: [
    defineField({name: 'title', type: 'string', group: 'when', validation: (r) => r.required()}),
    defineField({
      name: 'slug',
      title: 'Web address',
      type: 'slug',
      group: 'when',
      options: {source: 'title', maxLength: 96},
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'category',
      type: 'string',
      group: 'when',
      initialValue: 'Meeting',
      options: {
        list: [
          'Meeting',
          'Committee Meeting',
          'Stakeholders Meeting',
          'Webinar',
          'Training / IDP',
          'Awareness Day',
          'Conference',
          'Other',
        ],
      },
    }),
    defineField({
      name: 'start',
      title: 'Starts',
      description: 'First date and time (Eastern Time). For repeating events this is the first one.',
      type: 'datetime',
      group: 'when',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'end',
      title: 'Ends',
      description: 'Optional. Used for the length of each one.',
      type: 'datetime',
      group: 'when',
      validation: (r) =>
        r.custom((end, ctx) => {
          const start = (ctx.document as {start?: string} | undefined)?.start
          return end && start && new Date(end) < new Date(start) ? 'The end must be after the start.' : true
        }),
    }),
    defineField({
      name: 'allDay',
      title: 'All day (hide the time)',
      type: 'boolean',
      group: 'when',
      initialValue: false,
    }),
    defineField({
      name: 'repeat',
      title: 'Repeat',
      description: 'Leave on "Does not repeat" for a single event.',
      type: 'object',
      group: 'when',
      options: {collapsible: true, collapsed: false},
      fields: [
        defineField({
          name: 'frequency',
          title: 'How often',
          type: 'string',
          initialValue: 'none',
          options: {
            list: [
              {title: 'Does not repeat', value: 'none'},
              {title: 'Every day', value: 'daily'},
              {title: 'Every week (same weekday)', value: 'weekly'},
              {title: 'Every month on the same date (for example the 15th)', value: 'monthlyDate'},
              {title: 'Every month on the same weekday (for example the first Tuesday)', value: 'monthlyWeekday'},
            ],
            layout: 'radio',
          },
        }),
        defineField({
          name: 'interval',
          title: 'Every how many?',
          description: '1 = every time, 2 = every other week or month, and so on.',
          type: 'number',
          initialValue: 1,
          validation: (r) => r.integer().min(1).max(12),
          hidden: ({parent}) => !parent?.frequency || parent.frequency === 'none',
        }),
        defineField({
          name: 'until',
          title: 'Stop repeating after',
          description: 'Optional last date. Leave empty to repeat with no end date.',
          type: 'date',
          hidden: ({parent}) => !parent?.frequency || parent.frequency === 'none',
          validation: (r) =>
            r.custom((until, ctx) => {
              const start = (ctx.document as {start?: string} | undefined)?.start
              return until && start && until < start.slice(0, 10)
                ? 'This date is before the event starts, so nothing would show. Check the year.'
                : true
            }),
        }),
      ],
    }),
    defineField({
      name: 'extraDates',
      title: 'Extra dates',
      description:
        'For schedules that are not a pattern, add each session here (for example 2026-01-12 9:00 AM, 2026-02-09 9:00 AM). Each lasts as long as the main event.',
      type: 'array',
      group: 'when',
      of: [defineArrayMember({type: 'datetime'})],
    }),
    defineField({
      name: 'skipDates',
      title: 'Skip these dates',
      description: 'Cancelled or moved meetings: add the date and that one is removed from the calendar.',
      type: 'array',
      group: 'when',
      of: [defineArrayMember({type: 'date'})],
    }),
    defineField({
      name: 'location',
      type: 'string',
      group: 'details',
      description: 'Address or room, or "Online".',
    }),
    defineField({
      name: 'meetingUrl',
      title: 'Meeting link (Zoom, Teams, etc.)',
      type: 'url',
      group: 'details',
      validation: (r) => r.uri({scheme: ['https', 'http']}),
    }),
    defineField({name: 'description', type: 'text', rows: 6, group: 'details'}),
    defineField({
      name: 'registrationForm',
      title: 'Sign-up form',
      description:
        'Optional. Shows this form on the event page. If the form has a "Choose a session date" question, it will list this event\'s upcoming dates.',
      type: 'reference',
      to: [{type: 'form'}],
      group: 'signup',
    }),
    defineField({
      name: 'registrationUrl',
      title: 'Or a sign-up link',
      description: 'Optional, for registration on another site.',
      type: 'url',
      group: 'signup',
      validation: (r) => r.uri({scheme: ['https', 'http']}),
    }),
  ],
  orderings: [
    {title: 'Start date, newest first', name: 'startDesc', by: [{field: 'start', direction: 'desc'}]},
    {title: 'Start date, oldest first', name: 'startAsc', by: [{field: 'start', direction: 'asc'}]},
  ],
  preview: {
    select: {title: 'title', start: 'start', freq: 'repeat.frequency', category: 'category'},
    prepare: ({title, start, freq, category}) => ({
      title,
      subtitle: [
        start ? new Date(start).toLocaleDateString('en-US', {timeZone: 'America/New_York', dateStyle: 'medium'}) : 'No date',
        freq && freq !== 'none' ? 'repeats' : '',
        category,
      ]
        .filter(Boolean)
        .join(' · '),
    }),
  },
})
