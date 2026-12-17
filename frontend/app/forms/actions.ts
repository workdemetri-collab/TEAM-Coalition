'use server'

import {redirect} from 'next/navigation'

import {expandEvent, formatWhen, type EventDoc} from '@/lib/events'
import {DISPLAY_ONLY, type FormField} from '@/lib/forms'
import {eventByIdQuery} from '@/sanity/lib/events'
import {getWriteClient} from '@/sanity/lib/write'

export type FormState = {status: 'idle' | 'error' | 'success'; message?: string; errors?: Record<string, string>}

type FullForm = {
  _id: string
  title: string
  fields: FormField[]
  notifyTo?: string[]
  notifySubject?: string
  confirmationBody?: string
  confirmationSubject?: string
  successMessage?: string
  redirectUrl?: string
  store?: boolean
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

async function sendEmail(opts: {to: string[]; subject: string; html: string; replyTo?: string}) {
  const key = process.env.RESEND_API_KEY
  if (!key) {
    console.warn('RESEND_API_KEY is not set; email not sent:', opts.subject)
    return
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {Authorization: `Bearer ${key}`, 'Content-Type': 'application/json'},
    body: JSON.stringify({
      from: process.env.FORMS_FROM_EMAIL || 'TEAM Coalition <info@teamcoalition.org>',
      to: opts.to,
      subject: opts.subject,
      html: opts.html,
      ...(opts.replyTo ? {reply_to: opts.replyTo} : {}),
    }),
  })
  if (!res.ok) console.error('Resend error', res.status, await res.text())
}

export async function submitForm(_prev: FormState, formData: FormData): Promise<FormState> {
  // Spam traps: hidden field must be empty, and bots tend to submit instantly.
  if (String(formData.get('website') || '') !== '') return {status: 'success', message: 'Thank you!'}
  const started = Number(formData.get('_t') || 0)
  if (started && Date.now() - started < 2000) return {status: 'error', message: 'Please try again.'}

  const formId = String(formData.get('_form') || '')
  const client = getWriteClient()
  const form = await client.fetch<FullForm | null>(
    `*[_type == "form" && _id == $id][0]{_id, title, fields, notifyTo, notifySubject, confirmationBody, confirmationSubject, successMessage, redirectUrl, store}`,
    {id: formId},
  )
  if (!form) return {status: 'error', message: 'This form is not available right now.'}

  const errors: Record<string, string> = {}
  const answers: {label: string; value: string}[] = []
  let personEmail = ''

  for (const f of form.fields || []) {
    if (DISPLAY_ONLY.includes(f.type)) continue
    const name = `f_${f._key}`
    let value = ''
    if (f.type === 'checkboxes') value = formData.getAll(name).map(String).filter((v) => f.options?.includes(v)).join(', ')
    else if (f.type === 'checkbox' || f.type === 'age21') value = formData.get(name) ? 'Yes' : 'No'
    else value = String(formData.get(name) || '').trim().slice(0, 5000)

    // Email questions are always required so staff can reply to the person.
    const mustHave = f.required || f.type === 'email' || f.type === 'age21'
    if (mustHave && (value === '' || ((f.type === 'checkbox' || f.type === 'age21') && value === 'No'))) {
      errors[f._key] = f.type === 'age21' ? 'You must be 21 or older to take this pledge.' : 'This is required.'
      continue
    }
    if (value && f.type === 'eventDate') {
      // The person picked one of the event's upcoming dates; keep a readable version of it.
      const eventId = f.event?._ref || String(formData.get('_event') || '')
      const ev = eventId ? await client.fetch<EventDoc | null>(eventByIdQuery, {id: eventId}) : null
      const now = Date.now()
      const hit = ev ? expandEvent(ev, now - 3 * 3600 * 1000, now + 400 * 24 * 3600 * 1000).find((o) => String(o.start) === value) : undefined
      if (ev && hit) value = `${ev.title}: ${formatWhen(hit)}`
      else errors[f._key] = 'That date is no longer available. Please choose another.'
    }
    if (value && f.type === 'email' && !EMAIL.test(value)) errors[f._key] = 'Enter a valid email address.'
    if (value && (f.type === 'select' || f.type === 'radio' || f.type === 'buttons') && !f.options?.includes(value)) errors[f._key] = 'Choose one of the listed options.'
    if (f.type === 'email' && !personEmail && EMAIL.test(value)) personEmail = value
    answers.push({label: f.label, value})
  }
  if (Object.keys(errors).length) return {status: 'error', message: 'Please fix the highlighted questions.', errors}

  const when = new Date().toISOString()
  if (form.store !== false) {
    await client.create({
      _type: 'formSubmission',
      form: {_type: 'reference', _ref: form._id},
      formTitle: form.title,
      submittedAt: when,
      answers: answers.map((a, i) => ({_key: `a${i}`, ...a})),
    })
  }

  const table = answers
    .map((a) => `<tr><td style="padding:4px 12px 4px 0;vertical-align:top"><b>${esc(a.label)}</b></td><td>${esc(a.value) || '&nbsp;'}</td></tr>`)
    .join('')
  // Lets subjects use answers, e.g. "Certification Card Request: {First name} {Last name}"
  const fill = (t: string) => answers.reduce((acc, a) => acc.split(`{${a.label}}`).join(a.value.replace(/[\r\n]+/g, ' ')), t)
  if (form.notifyTo?.length) {
    await sendEmail({
      to: form.notifyTo,
      subject: fill(form.notifySubject || `New submission: ${form.title}`),
      html: `<p>${esc(form.title)}, ${esc(when)}</p><table>${table}</table>`,
      replyTo: personEmail || undefined,
    })
  }
  if (form.confirmationBody && personEmail) {
    let body = esc(form.confirmationBody)
    for (const a of answers) body = body.split(`{${esc(a.label)}}`).join(esc(a.value))
    await sendEmail({
      to: [personEmail],
      subject: form.confirmationSubject || `Thank you, ${form.title}`,
      html: `<div style="white-space:pre-wrap">${body}</div>`,
    })
  }

  if (form.redirectUrl && form.redirectUrl.startsWith('/') && !form.redirectUrl.startsWith('//')) redirect(form.redirectUrl)
  return {status: 'success', message: form.successMessage || 'Thank you! Your form has been submitted.'}
}
