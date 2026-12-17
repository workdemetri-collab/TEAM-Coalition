import type {Metadata} from 'next'
import {notFound} from 'next/navigation'

import {sameKey} from '@/lib/formkey'
import {getWriteClient} from '@/sanity/lib/write'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {title: 'Pledge entries', robots: {index: false, follow: false}}

type Form = {_id: string; title: string; venueAccessKey?: string; fields?: {label: string; type: string}[]}

/** A private page for one venue: its own form's entries, nothing else. Link = /entries/<form id>?key=<access key> */
export default async function Entries(props: PageProps<'/entries/[form]'>) {
  const {form: slug} = await props.params
  const sp = await props.searchParams
  const key = typeof sp.key === 'string' ? sp.key : ''
  const client = getWriteClient()
  const form = await client.fetch<Form | null>(`*[_type == "form" && slug.current == $slug][0]{_id, title, venueAccessKey, fields}`, {slug})
  if (!form?.venueAccessKey || !sameKey(form.venueAccessKey, key)) notFound()

  const [total, recent] = await Promise.all([
    client.fetch<number>(`count(*[_type == "formSubmission" && form._ref == $id])`, {id: form._id}),
    client.fetch<{_id: string; submittedAt: string; answers?: {label: string; value: string}[]}[]>(
      `*[_type == "formSubmission" && form._ref == $id] | order(submittedAt desc)[0...50]{_id, submittedAt, answers}`,
      {id: form._id},
    ),
  ])
  const labels = (form.fields || []).filter((f) => f.type !== 'heading' && f.type !== 'note').map((f) => f.label)
  for (const r of recent) for (const a of r.answers || []) if (!labels.includes(a.label)) labels.push(a.label)
  const dl = `/api/forms/export?form=${encodeURIComponent(form._id)}&key=${encodeURIComponent(key)}`

  return (
    <div className="wrap" style={{padding: '40px 0 80px'}}>
      <p className="eyebrow">Pledge entries</p>
      <h1>{form.title}</h1>
      <p>
        <strong>{total.toLocaleString('en-US')}</strong> entries in total. The newest 50 are shown below. Download the spreadsheet for everything.
      </p>
      <form method="get" action="/api/forms/export" style={{display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'end', margin: '1.2em 0'}}>
        <input type="hidden" name="form" value={form._id} />
        <input type="hidden" name="key" value={key} />
        <label>
          From <input type="date" name="from" />
        </label>
        <label>
          To <input type="date" name="to" />
        </label>
        <button className="btn" type="submit">
          Download spreadsheet (CSV)
        </button>
      </form>
      <p style={{fontSize: '0.9rem', opacity: 0.8}}>
        Leave the dates empty to download every entry. <a href={dl}>Download all</a>
      </p>
      <div style={{overflowX: 'auto'}}>
        <table style={{borderCollapse: 'collapse', width: '100%'}}>
          <thead>
            <tr>
              {['Submitted', ...labels].map((l) => (
                <th key={l} style={{textAlign: 'left', padding: '6px 10px', borderBottom: '2px solid currentColor', whiteSpace: 'nowrap'}}>
                  {l}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {recent.map((r) => {
              const by = new Map((r.answers || []).map((a) => [a.label, a.value]))
              return (
                <tr key={r._id}>
                  <td style={{padding: '6px 10px', borderBottom: '1px solid rgba(128,128,128,.3)', whiteSpace: 'nowrap'}}>{new Date(r.submittedAt).toLocaleString('en-US', {timeZone: 'America/New_York'})}</td>
                  {labels.map((l) => (
                    <td key={l} style={{padding: '6px 10px', borderBottom: '1px solid rgba(128,128,128,.3)'}}>
                      {by.get(l) ?? ''}
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
