import {defineArrayMember, defineField, defineType} from 'sanity'
import {TrendUpwardIcon, PinIcon, DocumentIcon} from '@sanity/icons'

/**
 * "Fans Don't Let Fans Drive Drunk" (FDLFDD) section, rebuilt inside the TEAM Coalition site.
 * Lives at /fdlfdd on the website. Addresses ("path") match the old fansdontletfansdrivedrunk.org
 * addresses without the leading and trailing slash (for example "nfl/atlanta-falcons").
 */

const LEAGUE_OPTIONS = [
  {title: 'NFL', value: 'nfl'},
  {title: 'MLB', value: 'mlb'},
  {title: 'NBA', value: 'nba'},
  {title: 'NHL', value: 'nhl'},
  {title: 'MLS', value: 'mls'},
  {title: 'NASCAR', value: 'nascar'},
  {title: 'Live Nation', value: 'live-nation'},
  {title: 'NCAA', value: 'ncaa'},
  {title: 'SMA', value: 'sma'},
]

const pathField = defineField({
  name: 'path',
  title: 'Web address',
  description: 'Without slashes at the start or end, for example nfl/atlanta-falcons. Appears as /fdlfdd/nfl/atlanta-falcons.',
  type: 'string',
  validation: (r) => r.required().regex(/^[a-z0-9][a-z0-9\-_/.]*[a-z0-9]$/, {name: 'web address', invert: false}),
})

export const fdLeague = defineType({
  name: 'fdLeague',
  title: 'FDLFDD League',
  type: 'document',
  icon: PinIcon,
  fields: [
    defineField({name: 'title', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'slug', title: 'Web address', type: 'string', description: 'For example nfl', options: {list: LEAGUE_OPTIONS}, validation: (r) => r.required()}),
    defineField({name: 'order', title: 'Order in the menu', type: 'number', initialValue: 10}),
    defineField({name: 'intro', title: 'Intro line', type: 'string'}),
    defineField({
      name: 'divisions',
      title: 'Teams and venues, grouped',
      description: 'Each group (a division, conference or owner) shows a row of logos on the league page.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'division',
          fields: [
            defineField({name: 'title', type: 'string'}),
            defineField({
              name: 'tiles',
              type: 'array',
              of: [
                defineArrayMember({
                  type: 'object',
                  name: 'tile',
                  fields: [
                    defineField({name: 'title', type: 'string', validation: (r) => r.required()}),
                    defineField({name: 'href', title: 'Link', description: 'A web address, either on this site (nfl/atlanta-falcons) or a full https:// link.', type: 'string'}),
                    defineField({name: 'logo', type: 'image'}),
                  ],
                  preview: {select: {title: 'title', media: 'logo', subtitle: 'href'}},
                }),
              ],
            }),
          ],
          preview: {select: {title: 'title', tiles: 'tiles'}, prepare: ({title, tiles}) => ({title, subtitle: `${(tiles || []).length} logos`})},
        }),
      ],
    }),
  ],
  orderings: [{title: 'Menu order', name: 'order', by: [{field: 'order', direction: 'asc'}]}],
  preview: {select: {title: 'title', subtitle: 'slug'}},
})

export const fdVenue = defineType({
  name: 'fdVenue',
  title: 'FDLFDD Team or Venue',
  type: 'document',
  icon: PinIcon,
  groups: [
    {name: 'basics', title: 'Basics', default: true},
    {name: 'sections', title: 'Sections'},
  ],
  fields: [
    defineField({name: 'title', type: 'string', group: 'basics', validation: (r) => r.required()}),
    {...pathField, group: 'basics'},
    defineField({name: 'league', type: 'string', group: 'basics', options: {list: LEAGUE_OPTIONS}, validation: (r) => r.required()}),
    defineField({
      name: 'accent',
      title: 'Team color',
      description: 'Used for headings and bullets on this page, for example #A71930.',
      type: 'string',
      group: 'basics',
      validation: (r) => r.regex(/^#[0-9a-fA-F]{3,8}$/, {name: 'hex color'}).warning('Use a color like #A71930'),
    }),
    defineField({name: 'logo', type: 'image', group: 'basics'}),
    defineField({name: 'intro', type: 'text', rows: 3, group: 'basics'}),
    defineField({
      name: 'sections',
      description: 'The expandable sections on the page (Partners, Policies, Training...).',
      type: 'array',
      group: 'sections',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'venueSection',
          fields: [
            defineField({name: 'title', type: 'string'}),
            defineField({
              name: 'blocks',
              type: 'array',
              of: [
                defineArrayMember({
                  type: 'object',
                  name: 'fdGroup',
                  title: 'Label and value list',
                  fields: [
                    defineField({name: 'heading', type: 'string'}),
                    defineField({
                      name: 'items',
                      type: 'array',
                      of: [
                        defineArrayMember({
                          type: 'object',
                          fields: [
                            defineField({name: 'label', type: 'string'}),
                            defineField({name: 'value', type: 'text', rows: 2}),
                          ],
                          preview: {select: {title: 'label', subtitle: 'value'}},
                        }),
                      ],
                    }),
                  ],
                  preview: {select: {title: 'heading'}, prepare: ({title}) => ({title: title || 'List', subtitle: 'Label and value list'})},
                }),
                defineArrayMember({
                  type: 'object',
                  name: 'fdTable',
                  title: 'Table of years',
                  fields: [
                    defineField({name: 'heading', type: 'string'}),
                    defineField({name: 'headLabel', title: 'Left column title', type: 'string', initialValue: 'Year'}),
                    defineField({name: 'headValue', title: 'Right column title', type: 'string'}),
                    defineField({
                      name: 'rows',
                      type: 'array',
                      of: [
                        defineArrayMember({
                          type: 'object',
                          fields: [defineField({name: 'label', type: 'string'}), defineField({name: 'value', type: 'string'})],
                          preview: {select: {title: 'label', subtitle: 'value'}},
                        }),
                      ],
                    }),
                  ],
                  preview: {select: {title: 'heading'}, prepare: ({title}) => ({title: title || 'Table', subtitle: 'Table of years'})},
                }),
                defineArrayMember({
                  type: 'object',
                  name: 'fdList',
                  title: 'Bullet list',
                  fields: [defineField({name: 'heading', type: 'string'}), defineField({name: 'items', type: 'array', of: [{type: 'string'}]})],
                  preview: {select: {title: 'heading', items: 'items'}, prepare: ({title, items}) => ({title: title || 'Bullet list', subtitle: `${(items || []).length} items`})},
                }),
                defineArrayMember({
                  type: 'object',
                  name: 'fdHtml',
                  title: 'Text (HTML)',
                  fields: [defineField({name: 'html', title: 'HTML', type: 'text', rows: 8})],
                  preview: {select: {title: 'html'}, prepare: ({title}) => ({title: String(title || '').replace(/<[^>]+>/g, ' ').slice(0, 80), subtitle: 'Text'})},
                }),
              ],
            }),
          ],
          preview: {select: {title: 'title', blocks: 'blocks'}, prepare: ({title, blocks}) => ({title: title || '(no title)', subtitle: `${(blocks || []).length} blocks`})},
        }),
      ],
    }),
  ],
  preview: {select: {title: 'title', subtitle: 'path', media: 'logo'}},
})

export const fdPage = defineType({
  name: 'fdPage',
  title: 'FDLFDD Page',
  type: 'document',
  icon: DocumentIcon,
  fields: [
    defineField({name: 'title', type: 'string', validation: (r) => r.required()}),
    pathField,
    defineField({name: 'league', type: 'string', description: 'Optional. Puts the page under this league in the menu.', options: {list: LEAGUE_OPTIONS}}),
    defineField({name: 'logo', type: 'image'}),
    defineField({name: 'html', title: 'Content (HTML)', type: 'text', rows: 20}),
  ],
  preview: {select: {title: 'title', subtitle: 'path'}},
})

export const fdStandings = defineType({
  name: 'fdStandings',
  title: 'FDLFDD Standings',
  type: 'document',
  icon: TrendUpwardIcon,
  fields: [
    defineField({name: 'league', type: 'string', options: {list: LEAGUE_OPTIONS}, validation: (r) => r.required()}),
    defineField({name: 'heading', type: 'text', rows: 2, description: 'Shown above the current season, for example "2026 Responsible Fan Standings".'}),
    defineField({
      name: 'seasons',
      description: 'Newest first. Mark one season as Current to show it as the live chart; older ones appear under Previous standings.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'season',
          fields: [
            defineField({name: 'year', type: 'string', description: 'For example 2026 or 2025-2026', validation: (r) => r.required()}),
            defineField({name: 'current', title: 'Current season', type: 'boolean', initialValue: false}),
            defineField({name: 'label', type: 'string', description: 'Optional text shown above the table.'}),
            defineField({name: 'total', title: 'Total reported', type: 'number', description: 'Leave empty to add up the teams below.'}),
            defineField({
              name: 'rows',
              title: 'Teams',
              type: 'array',
              of: [
                defineArrayMember({
                  type: 'object',
                  fields: [
                    defineField({name: 'team', type: 'string', validation: (r) => r.required()}),
                    defineField({name: 'value', title: 'Pledges', type: 'number'}),
                    defineField({name: 'games', title: 'Games', type: 'number'}),
                    defineField({name: 'color', type: 'string', description: 'Bar color, for example #A71930.'}),
                  ],
                  preview: {select: {title: 'team', subtitle: 'value'}, prepare: ({title, subtitle}) => ({title, subtitle: subtitle == null ? '' : String(subtitle)})},
                }),
              ],
            }),
          ],
          preview: {select: {title: 'year', current: 'current', total: 'total'}, prepare: ({title, current, total}) => ({title, subtitle: `${current ? 'Current · ' : ''}${total ?? ''}`})},
        }),
      ],
    }),
  ],
  preview: {select: {title: 'league', subtitle: 'heading'}, prepare: ({title, subtitle}) => ({title: `${String(title || '').toUpperCase()} standings`, subtitle})},
})

export const fdTypes = [fdLeague, fdVenue, fdPage, fdStandings]
