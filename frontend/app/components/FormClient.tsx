'use client'

import {startTransition, useActionState, useEffect, useRef, useState} from 'react'

import {type FormField, type PublicForm} from '@/lib/forms'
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

const EMAIL_DOMAINS = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'icloud.com']

/** Email box that offers one-tap endings (gmail.com, yahoo.com...) so nobody has to type them. */
function EmailInput(props: {id: string; name: string; invalid: boolean; describedBy?: string}) {
  const [v, setV] = useState('')
  const at = v.indexOf('@')
  const local = at >= 0 ? v.slice(0, at) : v
  const typed = at >= 0 ? v.slice(at + 1).toLowerCase() : ''
  const options = local ? EMAIL_DOMAINS.filter((d) => d !== typed && d.startsWith(typed)) : []
  return (
    <>
      <input
        type="email"
        id={props.id}
        name={props.name}
        required
        value={v}
        onChange={(e) => setV(e.target.value.trim())}
        aria-invalid={props.invalid}
        aria-describedby={props.describedBy}
        autoComplete="email"
        inputMode="email"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
      />
      {options.length > 0 && (
        <div className="email-hints" aria-label="Email endings">
          {options.map((d) => (
            <button type="button" key={d} onMouseDown={(e) => e.preventDefault()} onClick={() => setV(`${local}@${d}`)}>
              @{d}
            </button>
          ))}
        </div>
      )}
    </>
  )
}

type Ctx = {formId: string; errors?: Record<string, string>; defaultEventId?: string}

function Field({f, ctx}: {f: FormField; ctx: Ctx}) {
  const name = `f_${f._key}`
  const err = ctx.errors?.[f._key]
  const cls = `form-field${f.half ? ' half' : ''}`
  if (f.type === 'heading') return <h3 className="form-heading">{f.label}</h3>
  if (f.type === 'note') return <p className="form-note">{f.label}</p>
  const id = `${ctx.formId}-${f._key}`
  const common = {id, name, required: f.required || f.type === 'email', 'aria-invalid': !!err, 'aria-describedby': err ? `${id}-err` : undefined}
  return (
    <div className={cls} data-field={f._key}>
      {f.type === 'age21' ? (
        <label className="choice age">
          <input type="checkbox" id={id} name={name} required aria-invalid={!!err} />
          <span>{f.label || 'I am 21 or older'}</span>
        </label>
      ) : f.type === 'checkbox' ? (
        <label className="check">
          <input type="checkbox" {...common} /> <span>{f.label}</span>
        </label>
      ) : f.type === 'buttons' ? (
        <fieldset className="choice-set">
          <legend>
            {f.label}
            {f.required ? ' *' : ''}
          </legend>
          <div className="choice-grid">
            {f.options?.map((o) => (
              <label key={o} className="choice">
                <input type="radio" name={name} value={o} required={f.required} />
                <span>{o}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : f.type === 'radio' || f.type === 'checkboxes' ? (
        <fieldset>
          <legend>
            {f.label}
            {f.required ? ' *' : ''}
          </legend>
          {f.options?.map((o) => (
            <label key={o} className="check">
              <input type={f.type === 'radio' ? 'radio' : 'checkbox'} name={name} value={o} required={f.type === 'radio' && f.required} /> <span>{o}</span>
            </label>
          ))}
        </fieldset>
      ) : (
        <>
          <label htmlFor={id}>
            {f.label}
            {f.required || f.type === 'email' ? ' *' : ''}
          </label>
          {f.type === 'eventDate' ? (
            <SessionDates eventId={f.event?._ref || ctx.defaultEventId} id={id} name={name} required={!!f.required} invalid={!!err} describedBy={err ? `${id}-err` : undefined} />
          ) : f.type === 'textarea' ? (
            <textarea rows={5} {...common} />
          ) : f.type === 'select' ? (
            <select {...common} defaultValue="">
              <option value="" disabled>Select…</option>
              {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          ) : f.type === 'email' ? (
            <EmailInput id={id} name={name} invalid={!!err} describedBy={err ? `${id}-err` : undefined} />
          ) : (
            <input type={f.type} {...common} autoComplete={f.type === 'tel' ? 'tel' : f.type === 'text' && /first name/i.test(f.label) ? 'given-name' : undefined} />
          )}
        </>
      )}
      {f.help && <small>{f.help}</small>}
      {err && <small id={`${id}-err`} className="form-error">{err}</small>}
    </div>
  )
}

export default function FormClient({form, defaultEventId}: {form: PublicForm; defaultEventId?: string}) {
  const [state, action, pending] = useActionState(submitForm, initial)
  const [started] = useState(() => Date.now())
  const [step, setStep] = useState(0)
  const formRef = useRef<HTMLFormElement>(null)
  const guided = form.layout === 'guided'

  // Guided forms: split the questions into screens
  const steps: FormField[][] = []
  form.fields.forEach((f, i) => {
    if (i === 0 || (guided && f.newStep)) steps.push([])
    steps[steps.length - 1].push(f)
  })
  const screens = guided ? steps : [form.fields]
  const last = screens.length - 1

  // After the server finds a problem, go back to the screen that has it
  useEffect(() => {
    if (!guided || !state.errors) return
    const bad = Object.keys(state.errors)
    const i = screens.findIndex((sc) => sc.some((f) => bad.includes(f._key)))
    if (i >= 0) setStep(i)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.errors])

  function validateScreen(i: number) {
    const el = formRef.current?.querySelector<HTMLElement>(`[data-screen="${i}"]`)
    if (!el) return true
    for (const c of Array.from(el.querySelectorAll<HTMLInputElement>('input,select,textarea'))) {
      if (!c.checkValidity()) {
        c.reportValidity()
        return false
      }
    }
    return true
  }
  function go(to: number) {
    setStep(to)
    requestAnimationFrame(() => {
      const f = formRef.current
      if (!f) return
      if (f.getBoundingClientRect().top < 0) f.scrollIntoView({block: 'start', behavior: 'smooth'})
      f.querySelector<HTMLElement>(`[data-screen="${to}"] input:not([type="radio"]):not([type="checkbox"]):not([type="hidden"]), [data-screen="${to}"] select, [data-screen="${to}"] textarea`)?.focus({preventScroll: true})
    })
  }
  const next = () => {
    if (validateScreen(step)) go(Math.min(step + 1, last))
  }

  if (state.status === 'success') {
    return (
      <div className={`form-success${guided ? ' big' : ''}`} role="status">
        {state.message}
      </div>
    )
  }

  const bannerUrl = guided && form.banner?.asset?.url ? `${form.banner.asset.url}?w=1200&auto=format&fit=max` : null
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i
  const themeStyle = (hex.test(form.brandColor || '') || hex.test(form.accentColor || ''))
    ? ({
        ...(hex.test(form.brandColor || '') ? {'--brand': form.brandColor, '--brand2': hex.test(form.accentColor || '') ? form.accentColor : form.brandColor} : {}),
        ...(hex.test(form.accentColor || '') ? {'--accent': form.accentColor} : {}),
      } as React.CSSProperties)
    : undefined
  const ctx: Ctx = {formId: form._id, errors: state.errors, defaultEventId}

  return (
    <form
      ref={formRef}
      className={`tc-form${guided ? ' guided' : ''}`}
      style={themeStyle}
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        if (guided && !validateScreen(step)) return
        const fd = new FormData(e.currentTarget)
        startTransition(() => action(fd))
      }}
      onKeyDown={(e) => {
        // Enter moves to the next screen instead of sending the form early
        if (guided && step < last && e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') {
          e.preventDefault()
          next()
        }
      }}
      onChange={(e) => {
        // A screen that is just one set of big buttons moves on as soon as one is tapped
        const t = e.target as HTMLInputElement
        if (guided && step < last && t.type === 'radio' && t.closest('.choice-set')) {
          const sc = screens[step].filter((f) => f.type !== 'heading' && f.type !== 'note')
          if (sc.length === 1) setTimeout(() => go(step + 1), 180)
        }
      }}
    >
      <input type="hidden" name="_form" value={form._id} />
      <input type="hidden" name="_t" value={started} />
      {defaultEventId && <input type="hidden" name="_event" value={defaultEventId} />}
      <div className="hp" aria-hidden="true">
        <label>
          Leave this empty <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {bannerUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="form-banner" src={bannerUrl} alt="" />
      )}
      {form.intro && <p className="form-intro">{form.intro}</p>}
      {guided && screens.length > 1 && (
        <ol className="form-steps" aria-label={`Step ${step + 1} of ${screens.length}`}>
          {screens.map((_, i) => (
            <li key={i} className={i === step ? 'on' : i < step ? 'done' : ''} />
          ))}
        </ol>
      )}
      {screens.map((sc, i) => (
        <div key={i} className="form-grid" data-screen={i} hidden={guided && i !== step}>
          {sc.map((f) => (
            <Field key={f._key} f={f} ctx={ctx} />
          ))}
        </div>
      ))}
      {state.status === 'error' && state.message && <p className="form-error" role="alert">{state.message}</p>}
      <div className="form-actions">
        {guided && step > 0 && (
          <button className="btn ghost" type="button" onClick={() => go(step - 1)}>
            Back
          </button>
        )}
        {guided && step < last ? (
          <button className="btn" type="button" onClick={next}>
            {form.nextLabel || 'Next'}
          </button>
        ) : (
          <button className="btn" type="submit" disabled={pending}>
            {pending ? 'Sending…' : form.submitLabel || 'Submit'}
          </button>
        )}
      </div>
      {form.footerLinks && form.footerLinks.length > 0 && (
        <p className="form-links">
          {form.footerLinks.map((l) => (
            <a key={l._key} href={l.href} target="_blank" rel="noopener noreferrer">
              {l.label}
            </a>
          ))}
        </p>
      )}
    </form>
  )
}
