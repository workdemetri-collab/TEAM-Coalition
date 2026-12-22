import type {Metadata} from 'next'
import Link from 'next/link'
import {notFound} from 'next/navigation'

import {sanityFetch} from '@/sanity/lib/live'
import {
  fdHref,
  fdHtml,
  imgUrl,
  leagueQuery,
  pathDocQuery,
  standingsQuery,
  FD_LEAGUES,
  type FdLeague,
  type FdPage,
  type FdSeason,
  type FdTile,
  type FdStandings,
  type FdVenue,
} from '@/lib/fdlfdd'
import Blocks from '../components/Blocks'
import Side from '../components/Side'
import StandingsBoard from '../components/StandingsBoard'

const fmt = (n?: number | null) => (n == null ? '' : n.toLocaleString('en-US'))
type Resolved =
  | {kind: 'standings'; league: string; data: FdStandings}
  | {kind: 'league'; data: FdLeague}
  | {kind: 'doc'; data: FdVenue | FdPage}

async function resolve(segs: string[]): Promise<Resolved | null> {
  const path = segs.map(decodeURIComponent).join('/').toLowerCase()
  if (segs.length === 2 && segs[1] === 'standings') {
    const {data} = await sanityFetch({query: standingsQuery, params: {league: segs[0]}, stega: false})
    if (data) return {kind: 'standings', league: segs[0], data: data as FdStandings}
  }
  if (segs.length === 1) {
    const {data} = await sanityFetch({query: leagueQuery, params: {slug: segs[0]}, stega: false})
    if (data) return {kind: 'league', data: data as FdLeague}
  }
  const {data} = await sanityFetch({query: pathDocQuery, params: {path}, stega: false})
  if (data) return {kind: 'doc', data: data as FdVenue | FdPage}
  return null
}

const leagueTitle = (slug?: string) => FD_LEAGUES.find((l) => l.slug === slug)?.title || (slug || '').toUpperCase()

export async function generateMetadata(props: PageProps<'/fdlfdd/[...path]'>): Promise<Metadata> {
  const {path} = await props.params
  const r = await resolve(path)
  if (!r) return {}
  const title =
    r.kind === 'standings' ? `${leagueTitle(r.league)} Standings` : r.kind === 'league' ? r.data.title : r.data.title
  return {title: `${title} | Fans Don't Let Fans Drive Drunk`, alternates: {canonical: `/fdlfdd/${path.join('/')}`}}
}

async function LeagueNav({slug, title, here}: {slug: string; title: string; here?: string}) {
  const wanted = [
    {path: 'about', label: 'About', key: 'about'},
    {path: 'past-responsibility-programs', label: 'Past programs', key: 'past'},
    {path: 'responsible-fans-for-the-season', label: 'Responsible fans', key: 'fans'},
  ]
  const {data} = await sanityFetch({
    query: `{"pages": *[_type == "fdPage" && path in $paths].path, "standings": count(*[_type == "fdStandings" && league == $slug])}`,
    params: {paths: wanted.map((w) => `${slug}/${w.path}`), slug},
    stega: false,
  })
  const have = new Set(((data as {pages?: string[]})?.pages || []) as string[])
  const hasStandings = ((data as {standings?: number})?.standings || 0) > 0
  const items = [
    {href: `/fdlfdd/${slug}`, label: `${title} teams`, key: 'home'},
    ...wanted.filter((w) => have.has(`${slug}/${w.path}`)).slice(0, 1).map((w) => ({href: `/fdlfdd/${slug}/${w.path}`, label: w.label, key: w.key})),
    ...(hasStandings ? [{href: `/fdlfdd/${slug}/standings`, label: 'Standings', key: 'standings'}] : []),
    ...wanted.filter((w) => have.has(`${slug}/${w.path}`)).slice(1).map((w) => ({href: `/fdlfdd/${slug}/${w.path}`, label: w.label, key: w.key})),
  ]
  return (
    <nav className="fd-subnav" aria-label={`${title} menu`}>
      {items.map((i) => (
        <Link key={i.key} href={i.href} aria-current={here === i.key ? 'page' : undefined}>
          {i.label}
        </Link>
      ))}
    </nav>
  )
}

function Tile({t}: {t: FdTile}) {
  const inner = (
    <>
      {imgUrl(t.logo, 200) ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imgUrl(t.logo, 200)} alt="" loading="lazy" />
      ) : (
        <span className="ph" aria-hidden="true" />
      )}
      <span>{t.title}</span>
    </>
  )
  if (!t.href) return <div className="fd-tile">{inner}</div>
  const href = fdHref(t.href)
  return /^https?:/.test(href) ? (
    <a href={href} rel="noopener">
      {inner}
    </a>
  ) : (
    <Link href={href}>{inner}</Link>
  )
}


export default async function FdPathPage(props: PageProps<'/fdlfdd/[...path]'>) {
  const {path} = await props.params
  const r = await resolve(path)
  if (!r) notFound()

  if (r.kind === 'league') {
    const l = r.data
    return (
      <div className="fd">
        <section className="fd-hero small">
          <div className="wrap">
            <p className="fd-eyebrow">
              <Link href="/fdlfdd">Fans Don&apos;t Let Fans Drive Drunk</Link>
            </p>
            <h1>{l.title}</h1>
            {l.intro && <p className="fd-lead">{l.intro}</p>}
            <LeagueNav slug={l.slug} title={l.title} here="home" />
          </div>
        </section>
        <div className="wrap fd-section fd-with-side">
          <Side current={l.slug} />
          <div className="fd-main fd-divs">
          {(l.divisions || []).map((d) => (
            <section key={d._key} className="fd-div">
              {d.title && <h2>{d.title}</h2>}
              <ul className="fd-tiles">
                {[...(d.tiles || [])].sort((a, b) => a.title.localeCompare(b.title, 'en', {sensitivity: 'base'})).map((t) => (
                  <li key={t._key}>
                    <Tile t={t} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
          </div>
        </div>
      </div>
    )
  }

  if (r.kind === 'standings') {
    const s = r.data
    const seasons = (s.seasons || []) as FdSeason[]
    const current = seasons.find((x) => x.current) || null
    const lt = leagueTitle(r.league)
    const {data: lg} = await sanityFetch({
      query: `{"tiles": *[_type == "fdLeague" && slug == $slug][0].divisions[].tiles[]{title, logo{asset->{url}}}, "venues": *[_type == "fdVenue" && league == $slug]{title, logo{asset->{url}}}}`,
      params: {slug: r.league},
      stega: false,
    })
    const norm = (x: string) => x.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]/g, '')
    const ALIAS: Record<string, string> = {clevelandindians: 'clevelandguardians', lafc: 'losangelesfc', arizonacoyotes: 'utahmammoth'}
    const logos: Record<string, string> = {}
    for (const t of [...((lg as any)?.tiles || []), ...((lg as any)?.venues || [])]) {
      const u = imgUrl(t?.logo, 120)
      if (u && t.title) logos[norm(t.title)] = u
    }
    const keys = Object.keys(logos)
    const logoFor = (team: string) => {
      const k = norm(team)
      if (logos[ALIAS[k] || k]) return logos[ALIAS[k] || k]
      const m = keys.find((x) => x.length > 6 && k.length > 6 && (x.startsWith(k) || k.startsWith(x)))
      return m ? logos[m] : undefined
    }
    const teamLogos: Record<string, string> = {}
    for (const se of seasons) for (const row of se.rows || []) { const u = row.team ? logoFor(row.team) : undefined; if (u) teamLogos[row.team] = u }
    return (
      <div className="fd">
        <section className="fd-hero small">
          <div className="wrap">
            <p className="fd-eyebrow">
              <Link href={`/fdlfdd/${r.league}`}>{lt}</Link>
            </p>
            <h1>{lt} Standings</h1>
            {current && (
              <p className="fd-lead">
                {s.heading ? s.heading.split('\n')[0] : `${current.year} season`}
              </p>
            )}
            <LeagueNav slug={r.league} title={lt} here="standings" />
          </div>
        </section>
        <div className="wrap fd-section fd-with-side">
          <Side current={r.league} />
          <div className="fd-main">
          <StandingsBoard seasons={seasons} league={lt} logos={teamLogos} />
          </div>
        </div>
      </div>
    )
  }

  const d = r.data
  if (d._type === 'fdVenue') {
    const v = d as FdVenue
    const style = v.accent ? ({'--fd-accent': v.accent} as React.CSSProperties) : undefined
    return (
      <div className="fd fd-venue" style={style}>
        <section className="fd-hero small">
          <div className="wrap fd-venue-head">
            {imgUrl(v.logo, 240) && (
              <span className="fd-venue-logo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imgUrl(v.logo, 240)} alt="" />
              </span>
            )}
            <div>
              <p className="fd-eyebrow">
                <Link href={`/fdlfdd/${v.league}`}>{leagueTitle(v.league)}</Link>
              </p>
              <h1>{v.title}</h1>
              {v.intro && <p className="fd-lead">{v.intro}</p>}
            </div>
          </div>
        </section>
        <div className="wrap fd-section fd-with-side">
          <Side current={v.league} />
          <div className="fd-main">
          {(v.sections || []).map((s, i) =>
            s.title ? (
              <details key={s._key} className="fd-acc" open={i === 0}>
                <summary>{s.title}</summary>
                <div className="fd-acc-body">
                  <Blocks blocks={s.blocks} />
                </div>
              </details>
            ) : (
              <div key={s._key} className="fd-plain">
                <Blocks blocks={s.blocks} />
              </div>
            ),
          )}
          </div>
        </div>
      </div>
    )
  }

  const p = d as FdPage
  const lg = p.league || p.path.split('/')[0]
  const known = FD_LEAGUES.some((l) => l.slug === lg)
  return (
    <div className="fd">
      <section className="fd-hero small">
        <div className="wrap">
          <p className="fd-eyebrow">
            {known ? <Link href={`/fdlfdd/${lg}`}>{leagueTitle(lg)}</Link> : <Link href="/fdlfdd">Fans Don&apos;t Let Fans Drive Drunk</Link>}
          </p>
          <h1>{p.title}</h1>
          {known && <LeagueNav slug={lg} title={leagueTitle(lg)} />}
        </div>
      </section>
      <div className="wrap fd-section fd-with-side">
        <Side current={known ? lg : undefined} />
        <div className="fd-main">
          <div className="fd-html prose" dangerouslySetInnerHTML={{__html: fdHtml(p.html)}} />
        </div>
      </div>
    </div>
  )
}
