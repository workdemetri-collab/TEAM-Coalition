import {sameKey} from '@/lib/formkey'
import {getWriteClient} from '@/sanity/lib/write'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

// Download entries as a spreadsheet file (CSV).
//   Staff:  /api/forms/export?form=<form id, or leave empty for all forms>&from=2026-01-01&to=2026-12-31
//           (browser login: any user name, password = FORMS_EXPORT_PASSWORD)
//   Venue:  /api/forms/export?form=<form id>&key=<the form's venue access key>   (that one form only)
// The file is built and sent in pieces, so forms with many thousands of entries do not time out.

function staffOk(request: Request) {
  const password = process.env.FORMS_EXPORT_PASSWORD
  if (!password) return false
  const header = request.headers.get('authorization') || ''
  if (!header.startsWith('Basic ')) return false
  const decoded = atob(header.slice(6))
  return decoded.slice(decoded.indexOf(':') + 1) === password
}

// Stops spreadsheet programs from running cells that begin with = + - @
const cell = (v: string) => {
  const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v
  return `"${safe.replace(/"/g, '""')}"`
}

type Row = {_id: string; submittedAt: string; formTitle: string; answers?: {label: string; value: string}[]}
const PAGE = 1000

export async function GET(request: Request) {
  const url = new URL(request.url)
  const formId = url.searchParams.get('form')
  const key = url.searchParams.get('key') || ''
  const client = getWriteClient()

  let allowed = staffOk(request)
  let name = 'form-submissions'
  if (!allowed && formId && key) {
    const f = await client.fetch<{venueAccessKey?: string; slug?: string} | null>(`*[_type == "form" && _id == $id][0]{venueAccessKey, "slug": slug.current}`, {id: formId})
    if (f?.venueAccessKey && sameKey(f.venueAccessKey, key)) {
      allowed = true
      name = f.slug || name
    }
  }
  if (!allowed) {
    if (!process.env.FORMS_EXPORT_PASSWORD && !key) return new Response('Export is not set up yet.', {status: 503})
    return new Response('Login required', {status: 401, headers: key ? {} : {'WWW-Authenticate': 'Basic realm="TEAM Coalition form exports"'}})
  }

  const from = url.searchParams.get('from') || '1970-01-01'
  const toRaw = url.searchParams.get('to')
  const to = toRaw ? `${toRaw}T23:59:59.999Z` : '9999-12-31'
  const filter = `_type == "formSubmission" && submittedAt >= $from && submittedAt <= $to && (!defined($form) || form._ref == $form)`
  const params = {from, to, form: formId}

  // First pass: the column names (cheap, only the question labels)
  const labels: string[] = []
  let lastAt = '', lastId = ''
  for (;;) {
    const part = await client.fetch<{_id: string; submittedAt: string; labels: string[]}[]>(
      `*[${filter} && (submittedAt > $lastAt || (submittedAt == $lastAt && _id > $lastId))] | order(submittedAt asc, _id asc)[0...${PAGE * 4}]{_id, submittedAt, "labels": answers[].label}`,
      {...params, lastAt, lastId},
    )
    for (const r of part) for (const l of r.labels || []) if (!labels.includes(l)) labels.push(l)
    if (part.length < PAGE * 4) break
    lastAt = part[part.length - 1].submittedAt
    lastId = part[part.length - 1]._id
  }

  const enc = new TextEncoder()
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      controller.enqueue(enc.encode('\uFEFF' + ['Submitted', 'Form', ...labels].map(cell).join(',') + '\r\n'))
      let at = '', id = ''
      for (;;) {
        const rows = await client.fetch<Row[]>(
          `*[${filter} && (submittedAt > $lastAt || (submittedAt == $lastAt && _id > $lastId))] | order(submittedAt asc, _id asc)[0...${PAGE}]{_id, submittedAt, formTitle, answers}`,
          {...params, lastAt: at, lastId: id},
        )
        let out = ''
        for (const r of rows) {
          const byLabel = new Map((r.answers || []).map((a) => [a.label, a.value]))
          out += [r.submittedAt, r.formTitle, ...labels.map((l) => byLabel.get(l) ?? '')].map((v) => cell(String(v ?? ''))).join(',') + '\r\n'
        }
        if (out) controller.enqueue(enc.encode(out))
        if (rows.length < PAGE) break
        at = rows[rows.length - 1].submittedAt
        id = rows[rows.length - 1]._id
      }
      controller.close()
    },
  })
  return new Response(stream, {
    headers: {'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${name}.csv"`, 'Cache-Control': 'no-store'},
  })
}
