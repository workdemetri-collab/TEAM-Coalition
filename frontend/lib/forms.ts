// Shared types for forms built in the Studio.
export type FormFieldType =
  | 'text' | 'textarea' | 'email' | 'tel' | 'number' | 'date'
  | 'select' | 'radio' | 'checkboxes' | 'checkbox' | 'heading' | 'note'

export type FormField = {
  _key: string
  label: string
  type: FormFieldType
  options?: string[]
  required?: boolean
  half?: boolean
  help?: string
}

export type PublicForm = {
  _id: string
  title: string
  intro?: string
  submitLabel?: string
  fields: FormField[]
}

export const DISPLAY_ONLY: FormFieldType[] = ['heading', 'note']
