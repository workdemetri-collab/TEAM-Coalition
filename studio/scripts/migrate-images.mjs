// Moves every photo and PDF that pages and posts load from the old WordPress site into Sanity,
// then points the content at the Sanity copies.
//
// From the studio/ folder:
//   Dry run (changes nothing):  npx sanity exec scripts/migrate-images.mjs --with-user-token
//   Do it:                      npx sanity exec scripts/migrate-images.mjs --with-user-token -- --apply
//
// Safe to stop and run again: finished uploads are remembered in image-migration-map.json,
// and anything that fails is left pointing at the old site so nothing breaks.
// Before changing any document, a copy is saved to image-migration-backup-<time>.json.
import {getCliClient} from 'sanity/cli'
import {existsSync, readFileSync, writeFileSync} from 'node:fs'

const apply = process.argv.includes('--apply')
const ORIGIN = (process.env.MEDIA_ORIGIN || 'https://teamcoalition.org').replace(/\/$/, '')
const MAP_FILE = 'image-migration-map.json'
const CONCURRENCY = 4

const client = getCliClient({apiVersion: '2024-01-01'})

// Matches /wp-content/uploads/... and /documents/... (optionally with https://teamcoalition.org in front).
const PATTERN =
  /(?<![\w.\-])(?:https?:\/\/(?:www\.)?teamcoalition\.org)?\/(?:wp-content\/uploads|documents)\/[^"'()\s<>\\]+/g
const IMAGE_EXT = /\.(jpe?g|png|gif|webp|svg)$/i
const NO_AUTO_FORMAT = /\.(gif|svg)$/i

const toPath = (match) => match.replace(/^https?:\/\/(?:www\.)?teamcoalition\.org/, '').replace(/\/+(?=$|[?#])/, '')

// Visit every string value inside a value and let fn(string) return a new string.
function mapStrings(value, fn) {
  if (typeof value === 'string') return fn(value)
  if (Array.isArray(value)) return value.map((v) => mapStrings(v, fn))
  if (value && typeof value === 'object') {
    const out = {}
    for (const [k, v] of Object.entries(value)) out[k] = k.startsWith('_') ? v : mapStrings(v, fn)
    return out
  }
  return value
}

const map = existsSync(MAP_FILE) ? JSON.parse(readFileSync(MAP_FILE, 'utf8')) : {}
const saveMap = () => writeFileSync(MAP_FILE, JSON.stringify(map, null, 2))

console.log('Reading pages and posts...')
const docs = await client.fetch(`*[_type in ["page","post"]]{_id, _type, content, pageBuilder}`)

// 1. Find every distinct old file the content uses.
const wanted = new Set()
for (const d of docs) {
  mapStrings({c: d.content, p: d.pageBuilder}, (s) => {
    for (const m of s.matchAll(PATTERN)) wanted.add(toPath(m[0]).split(/[?#]/)[0])
    return s
  })
}
const todo = [...wanted].filter((p) => !map[p])
console.log(`${docs.length} documents scanned.`)
console.log(`${wanted.size} different files are used (${wanted.size - todo.length} already moved, ${todo.length} to go).`)

if (!apply) {
  console.log('\nExamples:')
  for (const p of todo.slice(0, 8)) console.log('  ' + p)
  console.log('\nDry run only, nothing was changed. Run again with  -- --apply  to move them.')
  process.exit(0)
}

// 2. Upload each file to Sanity (Sanity fetches nothing itself, so we download then upload).
async function upload(path) {
  const url = ORIGIN + path.split('/').map((seg) => encodeURIComponent(decodeURIComponent(seg))).join('/')
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url)
      if (res.status === 404) throw new Error('404 not found on old site')
      if (!res.ok) throw new Error('HTTP ' + res.status)
      const body = Buffer.from(await res.arrayBuffer())
      const filename = decodeURIComponent(path.split('/').pop())
      const kind = IMAGE_EXT.test(path) ? 'image' : 'file'
      const asset = await client.assets.upload(kind, body, {
        filename,
        contentType: res.headers.get('content-type') || undefined,
      })
      return asset.url
    } catch (err) {
      if (attempt === 3 || String(err.message).startsWith('404')) throw err
      await new Promise((r) => setTimeout(r, 1500 * attempt))
    }
  }
}

const failed = []
let done = 0
let cursor = 0
async function worker() {
  while (cursor < todo.length) {
    const path = todo[cursor++]
    try {
      map[path] = await upload(path)
    } catch (err) {
      failed.push(`${path}  (${err.message})`)
    }
    done++
    if (done % 25 === 0 || done === todo.length) {
      saveMap()
      console.log(`  ${done}/${todo.length} uploaded, ${failed.length} failed`)
    }
  }
}
console.log('Uploading...')
await Promise.all(Array.from({length: CONCURRENCY}, worker))
saveMap()

// 3. Back up, then rewrite the content to use the Sanity copies.
const stamp = new Date().toISOString().replace(/[:.]/g, '-')
writeFileSync(`image-migration-backup-${stamp}.json`, JSON.stringify(docs, null, 2))

const rewrite = (s) =>
  s.replace(PATTERN, (m) => {
    const full = toPath(m)
    const path = full.split(/[?#]/)[0]
    const url = map[path]
    if (!url) return m
    return NO_AUTO_FORMAT.test(path) || !IMAGE_EXT.test(path) ? url : url + '?auto=format'
  })

async function commitWithRetry(patch) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await patch.commit()
    } catch (err) {
      if (attempt >= 5 || ![429, 500, 502, 503, 504].includes(err.statusCode)) throw err
      await new Promise((r) => setTimeout(r, 3000 * attempt))
    }
  }
}

let updated = 0
for (const d of docs) {
  const set = {}
  if (d.content) set.content = mapStrings(d.content, rewrite)
  if (d.pageBuilder) set.pageBuilder = mapStrings(d.pageBuilder, rewrite)
  const changed =
    (set.content && JSON.stringify(set.content) !== JSON.stringify(d.content)) ||
    (set.pageBuilder && JSON.stringify(set.pageBuilder) !== JSON.stringify(d.pageBuilder))
  if (!changed) continue
  await commitWithRetry(client.patch(d._id).set(set))
  updated++
  if (updated % 25 === 0) console.log(`  ${updated} documents updated`)
}

console.log(`\nDone. ${Object.keys(map).length} files are in Sanity, ${updated} documents updated.`)
if (failed.length) {
  console.log(`\n${failed.length} file(s) could not be copied and still load from the old site:`)
  failed.forEach((f) => console.log('  ' + f))
}
