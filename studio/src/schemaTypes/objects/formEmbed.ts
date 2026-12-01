import {defineField, defineType} from 'sanity'
import {EnvelopeIcon} from '@sanity/icons'

/** Puts one of the forms (Forms section) on a page. */
export const formEmbed = defineType({
  name: 'formEmbed',
  title: 'Form',
  type: 'object',
  icon: EnvelopeIcon,
  fields: [defineField({name: 'form', type: 'reference', to: [{type: 'form'}], validation: (r) => r.required()})],
  preview: {select: {title: 'form.title'}, prepare: ({title}) => ({title: title || 'Form', subtitle: 'Form'})},
})
