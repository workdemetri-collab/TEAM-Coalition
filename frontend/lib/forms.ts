// Shared types for forms built in the Studio.
export type FormFieldType =
  | 'text' | 'textarea' | 'email' | 'tel' | 'number' | 'date' | 'eventDate'
  | 'select' | 'radio' | 'checkboxes' | 'checkbox' | 'buttons' | 'age21' | 'heading' | 'note'

export type FormField = {
  _key: string
  label: string
  type: FormFieldType
  options?: string[]
  /** For "eventDate" questions: the event whose upcoming dates are offered. */
  event?: {_ref: string}
  required?: boolean
  half?: boolean
  help?: string
  /** Guided forms: start a new screen at this question. */
  newStep?: boolean
}

export type PublicForm = {
  _id: string
  title: string
  intro?: string
  submitLabel?: string
  layout?: 'standard' | 'guided'
  nextLabel?: string
  brandColor?: string
  accentColor?: string
  banner?: {asset?: {url?: string} | null} | null
  footerLinks?: {_key: string; label: string; href: string}[]
  fields: FormField[]
}

export const DISPLAY_ONLY: FormFieldType[] = ['heading', 'note']
