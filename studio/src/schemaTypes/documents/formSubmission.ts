import {defineArrayMember, defineField, defineType} from 'sanity'
import {InboxIcon} from '@sanity/icons'

/** Created automatically when someone submits a form. Not meant to be edited by hand. */
export const formSubmission = defineType({
  name: 'formSubmission',
  title: 'Form submission',
  type: 'document',
  icon: InboxIcon,
  readOnly: true,
  fields: [
    defineField({name: 'form', type: 'reference', to: [{type: 'form'}]}),
    defineField({name: 'formTitle', type: 'string'}),
    defineField({name: 'submittedAt', type: 'datetime'}),
    defineField({
      name: 'answers',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [defineField({name: 'label', type: 'string'}), defineField({name: 'value', type: 'text'})],
          preview: {select: {title: 'label', subtitle: 'value'}},
        }),
      ],
    }),
  ],
  orderings: [{title: 'Newest first', name: 'newest', by: [{field: 'submittedAt', direction: 'desc'}]}],
  preview: {select: {title: 'formTitle', subtitle: 'submittedAt'}},
})
