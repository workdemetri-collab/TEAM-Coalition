import {getWriteClient} from '@/sanity/lib/write'

export const dynamic = 'force-dynamic'

// Staff download: /api/forms/export?form=<form id or leave empty for all>&from=2026-01-01
// Protected with a browser login (any user name, password = FORMS_EXPORT_PASSWORD).
function authorized(request: Request) {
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

export async function GET(request: Request) {
  if (!process.env.FORMS_EXPORT_PASSWORD) return new Response('Export is not set up yet.', {status: 503})
  if (!authorized(request)) {
    return new Response('Login required', {status: 401, headers: {'WWW-Authenticate': 'Basic realm="TEAM Coalition form exports"'}})
  }
  const url = new URL(request.url)
  const formId = url.searchParams.get('form')
  const from = url.searchParams.get('from') || '1970-01-01'

  const rows = await getWriteClient().fetch<
    {submittedAt: string; formTitle: string; answers: {label: string; value: string}[]}[]
  >(
    `*[_type == "formSubmission" && submittedAt >= $from && (!defined($form) || form._ref == $form)] | order(submittedAt desc){submittedAt, formTitle, answers}`,
    {from, form: formId},
  )

  const labels: string[] = []
  for (const r of rows) for (const a of r.answers || []) if (!labels.includes(a.label)) labels.push(a.label)
  const lines = [['Submitted', 'Form', ...labels].map(cell).join(',')]
  for (const r of rows) {
    const byLabel = new Map((r.answers || []).map((a) => [a.label, a.value]))
    lines.push([r.submittedAt, r.formTitle, ...labels.map((l) => byLabel.get(l) ?? '')].map((v) => cell(String(v ?? ''))).join(','))
  }
  return new Response('﻿' + lines.join('\r\n'), {
    headers: {'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="form-submissions.csv"', 'Cache-Control': 'no-store'},
  })
}
