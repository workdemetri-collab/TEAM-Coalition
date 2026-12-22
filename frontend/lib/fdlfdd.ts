
export const OLD_SITE = 'https://fansdontletfansdrivedrunk.org'

export const FD_LEAGUES: {slug: string; title: string}[] = [
  {slug: 'nfl', title: 'NFL'},
  {slug: 'nba', title: 'NBA'},
  {slug: 'nhl', title: 'NHL'},
  {slug: 'mls', title: 'MLS'},
  {slug: 'nascar', title: 'NASCAR'},
  {slug: 'live-nation', title: 'Live Nation'},
  {slug: 'ncaa', title: 'NCAA'},
  {slug: 'sma', title: 'SMA'},
  {slug: 'mlb', title: 'Baseball'},
]

export type FdImage = {asset?: {url?: string} | null} | null | undefined
export type FdBlock =
  | {_type: 'fdGroup'; _key: string; heading?: string; items?: {label?: string; value?: string}[]}
  | {_type: 'fdTable'; _key: string; heading?: string; headLabel?: string; headValue?: string; rows?: {label?: string; value?: string}[]}
  | {_type: 'fdList'; _key: string; heading?: string; items?: string[]}
  | {_type: 'fdHtml'; _key: string; html?: string}
export type FdVenue = {
  _id: string
  _type: 'fdVenue'
  title: string
  path: string
  league?: string
  accent?: string
  intro?: string
  logo?: FdImage
  sections?: {_key: string; title?: string; blocks?: FdBlock[]}[]
}
export type FdPage = {_id: string; _type: 'fdPage'; title: string; path: string; league?: string; html?: string; logo?: FdImage}
export type FdTile = {_key: string; title: string; href?: string; logo?: FdImage}
export type FdLeague = {_id: string; title: string; slug: string; intro?: string; divisions?: {_key: string; title?: string; tiles?: FdTile[]}[]}
export type FdSeason = {
  _key: string
  year: string
  current?: boolean
  label?: string
  total?: number | null
  rows?: {_key: string; team: string; value?: number | null; games?: number | null; color?: string | null}[]
}
export type FdStandings = {_id: string; league: string; heading?: string; seasons?: FdSeason[]}

const IMG = `{asset->{url}}`
export const leagueQuery = `*[_type == "fdLeague" && slug == $slug][0]{_id, title, slug, intro, divisions[]{_key, title, tiles[]{_key, title, href, logo${IMG}}}}`
export const leaguesQuery = `*[_type == "fdLeague"] | order(order asc){_id, title, slug, intro}`
export const pathDocQuery = `*[_type in ["fdVenue", "fdPage"] && path == $path][0]{..., logo${IMG}}`
export const standingsQuery = `*[_type == "fdStandings" && league == $league][0]`

/** Where an old-site link now lives on this site. */
export function fdHref(href?: string | null): string {
  if (!href) return '#'
  if (/^https?:\/\//i.test(href)) {
    if (href.startsWith(OLD_SITE)) {
      const p = href.slice(OLD_SITE.length).replace(/^\/+|\/+$/g, '')
      return p ? `/fdlfdd/${p}` : '/fdlfdd'
    }
    return href
  }
  return `/fdlfdd/${href.replace(/^\/+|\/+$/g, '')}`
}

export const imgUrl = (img: FdImage, h = 160) => (img?.asset?.url ? `${img.asset.url}?h=${h}&auto=format&fit=max` : undefined)

/** Imported HTML uses a marker for links and files that pointed at the old site. */
export function fdHtml(html?: string | null): string {
  return (html || '')
    .replace(/\/fdlfdd\/__SITE__\/(wp-content|images|documents)\//g, `${OLD_SITE}/$1/`)
    .replace(/\/fdlfdd\/__SITE__\//g, '/fdlfdd/')
    .replace(/(["'(])(\/(?:wp-content\/uploads|documents)\/)/g, (_m, q: string, p: string) => `${q}${OLD_SITE}${p}`)
    .replace(/(https:\/\/cdn\.sanity\.io\/images\/[\w-]+\/[\w-]+\/[\w-]+\.(?:jpe?g|png|webp|gif))\?auto=format(?=["'\s)])/g, '$1?auto=format&w=1200&q=80&fit=max')
    .replace(/<a (?![^>]*target=)([^>]*href="https?:\/\/(?!teamcoalition\.org|team-coalition)[^"]+")/g, '<a rel="noopener" $1')
}
