'use client'

import {useActionState, useEffect, useState} from 'react'

import {DISPLAY_ONLY, type PublicForm} from '@/lib/forms'
import {submitForm, type FormState} from '@/app/forms/actions'

const initial: FormState = {status: 'idle'}

type DateChoice = {value: string; label: string}

/** Dropdown of an event's upcoming dates (loaded when the form appears so it is always current). */
function SessionDates({eventId, id, name, required, invalid, describedBy}: {eventId?: string; id: string; name: string; required: boolean; invalid: boolean; describedBy?: string}) {
  const [dates, setDates] = useState<DateChoice[] | null>(null)
  useEffect(() => {
    if (!eventId) return
    let live = true
    fetch(`/api/events/dates?event=${encodeURIComponent(eventId)}`)
      .then((r) => r.json())
      .then((j) => live && setDates(j.dates || []))
      .catch(() => live && setDates([]))
    return () => {
      live = false
    }
  }, [eventId])

  if (!eventId) return <p className="form-note">No event is chosen for this question yet.</p>
  if (dates === null) return <select id={id} name={name} disabled><option>Loading dates…</option></select>
  if (dates.length === 0) return <p className="form-note">There are no open dates right now. Please check back soon.</p>
  return (
    <select id={id} name={name} required={required} aria-invalid={invalid} aria-describedby={describedBy} defaultValue="">
      <option value="" disabled>Select a date…</option>
      {dates.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
    </select>
  )
}

export default function FormClient({form, defaultEventId}: {form: PublicForm; defaultEventId?: string}) {
  const [state, action, pending] = useActionState(submitForm, initial)
  const [started] = useState(() => Date.now())

  if (state.status === 'success') {
    return (
      <div className="form-success" role="status">
        {state.message}
      </div>
    )
  }

  return (
    <form action={action} className="tc-form" noValidate>
      <input type="hidden" name="_form" value={form._id} />
      <input type="hidden" name="_t" value={started} />
      {defaultEventId && <input type="hidden" name="_event" value={defaultEventId} />}
      <div className="hp" aria-hidden="true">
        <label>
          Leave this empty <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {form.intro && <p>{form.intro}</p>}
      <div className="form-grid">
        {form.fields.map((f) => {
          const name = `f_${f._key}`
          const err = state.errors?.[f._key]
          const cls = `form-field${f.half ? ' half' : ''}`
          if (f.type === 'heading') return <h3 key={f._key} className="form-heading">{f.label}</h3>
          if (f.type === 'note') return <p key={f._key} className="form-note">{f.label}</p>
          const id = `${form._id}-${f._key}`
          const common = {id, name, required: f.required || f.type === 'email', 'aria-invalid': !!err, 'aria-describedby': err ? `${id}-err` : undefined}
          return (
            <div key={f._key} className={cls}>
              {f.type === 'checkbox' ? (
                <label className="check">
                  <input type="checkbox" {...common} /> <span>{f.label}</span>
                </label>
              ) : f.type === 'radio' || f.type === 'checkboxes' ? (
                <fieldset>
                  <legend>{f.label}{f.required ? ' *' : ''}</legend>
                  {f.options?.map((o) => (
                    <label key={o} className="check">
                      <input type={f.type === 'radio' ? 'radio' : 'checkbox'} name={name} value={o} required={f.type === 'radio' && f.required} /> <span>{o}</span>
                    </label>
                  ))}
                </fieldset>
              ) : (
                <>
                  <label htmlFor={id}>{f.label}{f.required || f.type === 'email' ? ' *' : ''}</label>
                  {f.type === 'eventDate' ? (
                    <SessionDates
                      eventId={f.event?._ref || defaultEventId}
                      id={id}
                      name={name}
                      required={!!f.required}
                      invalid={!!err}
                      describedBy={err ? `${id}-err` : undefined}
                    />
                  ) : f.type === 'textarea' ? (
                    <textarea rows={5} {...common} />
                  ) : f.type === 'select' ? (
                    <select {...common} defaultValue="">
                      <option value="" disabled>Select…</option>
                      {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input type={f.type} {...common} autoComplete={f.type === 'email' ? 'email' : f.type === 'tel' ? 'tel' : undefined} />
                  )}
                </>
              )}
              {f.help && <small>{f.help}</small>}
              {err && <small id={`${id}-err`} className="form-error">{err}</small>}
            </div>
          )
        })}
      </div>
      {state.status === 'error' && state.message && <p className="form-error" role="alert">{state.message}</p>}
      <button className="btn" type="submit" disabled={pending}>{pending ? 'Sending…' : form.submitLabel || 'Submit'}</button>
    </form>
  )
}
