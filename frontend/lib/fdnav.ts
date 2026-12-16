// Menu for the "Fans Don't Let Fans Drive Drunk" site. Same look as the TEAM Coalition menu, its own items.
import type {NavLink} from '@/lib/nav'
import {SITE_URL} from '@/lib/site'

type League = {slug: string; title: string; about?: boolean; standings?: boolean; past?: boolean; fans?: boolean}
const L: League[] = [
  {slug: 'nfl', title: 'NFL', about: true, standings: true, past: true, fans: true},
  {slug: 'mlb', title: 'MLB', about: true, standings: true, past: true},
  {slug: 'nba', title: 'NBA', about: true, standings: true, fans: true},
  {slug: 'nhl', title: 'NHL', about: true, standings: true},
  {slug: 'mls', title: 'MLS', about: true, standings: true, past: true},
  {slug: 'nascar', title: 'NASCAR', standings: true},
  {slug: 'live-nation', title: 'Live Nation', about: true, standings: true},
  {slug: 'ncaa', title: 'NCAA'},
  {slug: 'sma', title: 'SMA'},
]

const links = (l: League): NavLink[] => [
  {href: `/fdlfdd/${l.slug}`, label: 'Teams & venues'},
  ...(l.about ? [{href: `/fdlfdd/${l.slug}/about`, label: 'About'}] : []),
  ...(l.standings ? [{href: `/fdlfdd/${l.slug}/standings`, label: 'Standings'}] : []),
  ...(l.past ? [{href: `/fdlfdd/${l.slug}/past-responsibility-programs`, label: 'Past programs'}] : []),
  ...(l.fans ? [{href: `/fdlfdd/${l.slug}/responsible-fans-for-the-season`, label: 'Responsible fans'}] : []),
]
const group = (slugs: string[]) =>
  slugs.map((s) => L.find((l) => l.slug === s)!).map((l) => ({title: l.title, links: links(l)}))

export const FD_NAV = [
  {title: 'Pro Sports', href: '/fdlfdd', groups: group(['nfl', 'mlb', 'nba', 'nhl', 'mls'])},
  {title: 'Racing & Concerts', href: '/fdlfdd', groups: group(['nascar', 'live-nation'])},
  {title: 'College & Stadiums', href: '/fdlfdd', groups: group(['ncaa', 'sma'])},
  {
    title: 'Standings',
    href: '/fdlfdd/nfl/standings',
    groups: [{title: 'Current season', links: L.filter((l) => l.standings).map((l) => ({href: `/fdlfdd/${l.slug}/standings`, label: `${l.title} standings`}))}],
  },
]

export const FD_UTILITY: {href: string; label: string; external?: boolean}[] = [
  {href: SITE_URL + '/', label: 'TEAM Coalition', external: true},
  {href: 'https://www.rhir.org/', label: 'Responsibility Has Its Rewards', external: true},
]
