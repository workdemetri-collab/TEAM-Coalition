// Swaps the old intro video for the new one in every Sanity document.
// Dry run:  npx sanity exec scripts/replace-video.mjs --with-user-token
// Apply:    npx sanity exec scripts/replace-video.mjs --with-user-token -- --apply
import {getCliClient} from 'sanity/cli'

const OLD = /https:\/\/www\.youtube\.com\/embed\/pZjrvk8PL60(\?si=[\w-]+(&amp;|&)?)?/g
const NEW = 'https://www.youtube.com/embed/9ZmWGIvQUi0?si=20uj4rqIpzGnVzrI'
const apply = process.argv.includes('--apply')
const client = getCliClient({apiVersion: '2024-01-01'})

const docs = await client.fetch(`*[_type in ["page","post"]]{_id, content, body}`)
let changed = 0
for (const d of docs) {
  const json = JSON.stringify(d)
  if (!json.includes('pZjrvk8PL60')) continue
  const patched = JSON.parse(json.replace(OLD, NEW))
  changed++
  console.log((apply ? 'Updating ' : 'Would update ') + d._id)
  if (apply) {
    const set = {}
    if (patched.content) set.content = patched.content
    if (patched.body) set.body = patched.body
    await client.patch(d._id).set(set).commit()
  }
}
console.log(`${changed} document(s) ${apply ? 'updated' : 'found (dry run, nothing changed)'}`)
