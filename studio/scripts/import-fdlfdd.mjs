// Imports the old "Fans Don't Let Fans Drive Drunk" website (fansdontletfansdrivedrunk.org) into Sanity.
// The content was extracted from the WordPress export into scripts/data/fdlfdd.json.
//
// From the studio/ folder:
//   Dry run (changes nothing):   npx sanity exec scripts/import-fdlfdd.mjs --with-user-token -- --only nfl
//   Import the NFL first:        npx sanity exec scripts/import-fdlfdd.mjs --with-user-token -- --only nfl --apply
//   Import everything:           npx sanity exec scripts/import-fdlfdd.mjs --with-user-token -- --apply
//
// Options:  --only <league>   nfl, mlb, nba, nhl, mls, nascar, live-nation, ncaa or sma
//           --overwrite       replace documents that already exist (otherwise they are left alone,
//                             so edits made in the Studio are never lost)
//
// Photos and PDFs are downloaded from the old site (which stays online) and stored in Sanity.
// Safe to stop and run again: finished uploads are remembered in fdlfdd-asset-map.json.
import {getCliClient} from 'sanity/cli'
import {existsSync, readFileSync, writeFileSync} from 'node:fs'

const args = process.argv.slice(2)
const apply = args.includes('--apply')
const overwrite = args.includes('--overwrite')
const onlyIdx = args.indexOf('--only')
const only = onlyIdx >= 0 ? args[onlyIdx + 1] : null
const ORIGIN = 'https://fansdontletfansdrivedrunk.org'
const MAP_FILE = 'fdlfdd-asset-map.json'

const client = getCliClient({apiVersion: '2024-01-01'})
const data = JSON.parse(readFileSync(new URL('./data/fdlfdd.json', import.meta.url), 'utf8'))

const norm = (p) => String(p || '').replace(/^https?:\/\/[^/]+/, '').replace(/^\/+|\/+$/g, '').toLowerCase()
const idPart = (p) => norm(p).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const key = (() => { let n = 0; return () => 'k' + (++n).toString(36) })()
const inScope = (leagueSlug) => !only || leagueSlug === only

// ---------- what exists
const venues = data.venues.filter((v) => inScope(v.league))
const pages = data.pages.filter((p) => (only ? norm(p.path).split('/')[0] === only : true))
const leagues = data.leagues.filter((l) => inScope(l.slug))
const standings = data.standings.filter((s) => inScope(s.league))
const known = new Set([...data.venues.map((v) => norm(v.path)), ...data.pages.map((p) => norm(p.path))])

// ---------- assets
const map = existsSync(MAP_FILE) ? JSON.parse(readFileSync(MAP_FILE, 'utf8')) : {}
const saveMap = () => writeFileSync(MAP_FILE, JSON.stringify(map, null, 2))
const IMAGE = /\.(jpe?g|png|gif|webp|svg)$/i
const wanted = new Set()
const SITE_REF = /\/fdlfdd\/__SITE__\/(wp-content\/uploads\/[^"'\s)<>\\]+)/g

const htmlStrings = []
for (const v of venues) {
  if (v.pre) htmlStrings.push(v.pre)
  for (const s of v.sections) for (const b of s.blocks) if (b.kind === 'html') htmlStrings.push(b.html)
}
for (const p of pages) htmlStrings.push(p.html)
for (const h of htmlStrings) for (const m of h.matchAll(SITE_REF)) wanted.add(m[1].split(/[?#]/)[0])
const logoUrls = new Set()
for (const l of leagues) for (const d of l.divisions) for (const t of d.tiles) if (t.logo) logoUrls.add(t.logo)
for (const u of logoUrls) wanted.add(u.replace(ORIGIN + '/', '').split(/[?#]/)[0])

const todo = [...wanted].filter((p) => !map[p])
console.log(`${leagues.length} leagues, ${venues.length} team/venue pages, ${pages.length} other pages, ${standings.length} standings.`)
console.log(`${wanted.size} images and files used (${wanted.size - todo.length} already uploaded, ${todo.length} to go).`)

const ids = [
  ...leagues.map((l) => `fd-league-${l.slug}`),
  ...venues.map((v) => `fd-venue-${idPart(v.path)}`),
  ...pages.map((p) => `fd-page-${idPart(p.path)}`),
  ...standings.map((s) => `fd-standings-${s.league}`),
]
const existing = new Set(await client.fetch(`*[_id in $ids]._id`, {ids}))
console.log(`${ids.length} documents to write, ${existing.size} already exist${overwrite ? ' (will be replaced)' : ' (will be left alone; add --overwrite to replace)'}.`)

if (!apply) {
  console.log('\nDry run only, nothing was changed. Run again with  -- --apply  to import.')
  process.exit(0)
}

async function upload(path) {
  const url = ORIGIN + '/' + path.split('/').map((seg) => encodeURIComponent(decodeURIComponent(seg))).join('/')
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url)
      if (!res.ok) throw new Error('HTTP ' + res.status)
      const body = Buffer.from(await res.arrayBuffer())
      const isImg = IMAGE.test(path)
      const asset = await client.assets.upload(isImg ? 'image' : 'file', body, {
        filename: decodeURIComponent(path.split('/').pop()),
        contentType: res.headers.get('content-type') || undefined,
      })
      map[path] = {id: asset._id, url: asset.url, image: isImg}
      return true
    } catch (e) {
      if (attempt === 3) { console.log(`  could not copy ${path}: ${e.message}`); return false }
      await new Promise((r) => setTimeout(r, 800 * attempt))
    }
  }
}
let done = 0
async function worker(queue) {
  while (queue.length) {
    const p = queue.shift()
    await upload(p)
    if (++done % 20 === 0) { console.log(`  ${done}/${todo.length} uploaded`); saveMap() }
  }
}
const queue = [...todo]
await Promise.all([worker(queue), worker(queue), worker(queue), worker(queue)])
saveMap()

// ---------- build documents
const imageRef = (url) => {
  if (!url) return undefined
  const m = map[url.replace(ORIGIN + '/', '').split(/[?#]/)[0]]
  return m?.image ? {_type: 'image', asset: {_type: 'reference', _ref: m.id}} : undefined
}
const fixHtml = (h) =>
  (h || '').replace(SITE_REF, (all, p) => {
    const m = map[p.split(/[?#]/)[0]]
    return m ? m.url + (m.image ? '?auto=format' : '') : all
  })

// logo for a team page = the logo on its tile in the league grid
const logoByPath = {}
for (const l of data.leagues) for (const d of l.divisions) for (const t of d.tiles) if (t.logo) logoByPath[norm(t.path)] = t.logo

const docs = []
for (const l of leagues) {
  docs.push({
    _id: `fd-league-${l.slug}`,
    _type: 'fdLeague',
    title: l.title,
    slug: l.slug,
    order: l.order,
    divisions: l.divisions.map((d) => ({
      _key: key(),
      title: d.title.replace(new RegExp('^' + l.title + '\\s+', 'i'), '').replace(/^\d+$/, ''),
      tiles: d.tiles.map((t) => ({
        _key: key(),
        title: t.title,
        href: /^https?:/.test(t.path) ? t.path : known.has(norm(t.path)) ? norm(t.path) : undefined,
        logo: imageRef(t.logo),
      })),
    })),
  })
}
const withUrls = (it) => {
  let value = it.value
  if (it.valueHtml) for (const m of it.valueHtml.matchAll(/href="([^"]+)"/g)) if (!value.includes(m[1])) value += ` ${m[1]}`
  return {_key: key(), label: it.label, value}
}
for (const v of venues) {
  const sections = []
  if (v.pre) sections.push({_key: key(), title: '', blocks: [{_type: 'fdHtml', _key: key(), html: fixHtml(v.pre)}]})
  for (const s of v.sections) {
    sections.push({
      _key: key(),
      title: s.title,
      blocks: s.blocks.map((b) => {
        if (b.kind === 'group') return {_type: 'fdGroup', _key: key(), heading: b.heading, items: b.items.map(withUrls)}
        if (b.kind === 'table') return {_type: 'fdTable', _key: key(), heading: b.heading, headLabel: b.headLabel, headValue: b.headValue, rows: b.rows.map((r) => ({_key: key(), ...r}))}
        if (b.kind === 'list') return {_type: 'fdList', _key: key(), items: b.items}
        return {_type: 'fdHtml', _key: key(), html: fixHtml(b.html)}
      }),
    })
  }
  docs.push({
    _id: `fd-venue-${idPart(v.path)}`,
    _type: 'fdVenue',
    title: v.title,
    path: norm(v.path),
    league: v.league,
    accent: v.accent || undefined,
    logo: imageRef(logoByPath[norm(v.path)]),
    intro: v.intro,
    sections,
  })
}
for (const p of pages) {
  docs.push({
    _id: `fd-page-${idPart(p.path)}`,
    _type: 'fdPage',
    title: p.title,
    path: norm(p.path),
    league: LEAGUE_OF(p.path),
    html: fixHtml(p.html),
  })
}
function LEAGUE_OF(path) {
  const first = norm(path).split('/')[0]
  return data.leagues.some((l) => l.slug === first) ? first : undefined
}
for (const s of standings) {
  docs.push({
    _id: `fd-standings-${s.league}`,
    _type: 'fdStandings',
    league: s.league,
    heading: s.heading,
    seasons: s.seasons.map((x) => ({
      _key: key(),
      year: x.year,
      current: !!x.current,
      label: x.label || undefined,
      total: x.total ?? undefined,
      rows: x.rows.map((r) => ({_key: key(), team: r.team, value: r.value ?? undefined, games: r.games ?? undefined, color: r.color || undefined})),
    })),
  })
}

// ---------- write
const toWrite = docs.filter((d) => overwrite || !existing.has(d._id))
console.log(`\nWriting ${toWrite.length} documents...`)
for (let i = 0; i < toWrite.length; i += 25) {
  const tx = client.transaction()
  for (const d of toWrite.slice(i, i + 25)) tx.createOrReplace(d)
  await tx.commit({visibility: 'async'})
  console.log(`  ${Math.min(i + 25, toWrite.length)}/${toWrite.length}`)
}
console.log('\nDone. Open https://team-coalition.vercel.app/fdlfdd to see it.')
