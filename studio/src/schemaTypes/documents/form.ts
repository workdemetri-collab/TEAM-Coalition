import {defineArrayMember, defineField, defineType} from 'sanity'
import {EnvelopeIcon} from '@sanity/icons'

/**
 * A form that staff build in the Studio (replaces the old Ninja Forms).
 * Place it on a page with the "Form" block. Submissions are saved as "Form submission" documents
 * and emailed to the addresses below.
 */
export const form = defineType({
  name: 'form',
  title: 'Form',
  type: 'document',
  icon: EnvelopeIcon,
  groups: [
    {name: 'fields', title: 'Questions', default: true},
    {name: 'delivery', title: 'Emails & thank you'},
  ],
  fields: [
    defineField({name: 'title', type: 'string', validation: (r) => r.required()}),
    defineField({
      name: 'slug',
      title: 'Form ID',
      type: 'slug',
      options: {source: 'title', maxLength: 80},
      validation: (r) => r.required(),
    }),
    defineField({name: 'legacyId', title: 'Old Ninja Form ID', type: 'number', description: 'Optional, for reference only.'}),
    defineField({name: 'intro', title: 'Intro text (above the questions)', type: 'text', rows: 3}),
    defineField({
      name: 'layout',
      title: 'Layout',
      description: 'Guided shows one screen at a time with big buttons (best for pledges filled out on a phone). Standard shows every question on one page.',
      type: 'string',
      initialValue: 'standard',
      options: {list: [{title: 'Standard (all questions on one page)', value: 'standard'}, {title: 'Guided (one screen at a time)', value: 'guided'}], layout: 'radio'},
      group: 'fields',
    }),
    defineField({name: 'banner', title: 'Banner picture (top of a guided form)', type: 'image', options: {hotspot: true}, group: 'fields', hidden: ({parent}) => parent?.layout !== 'guided'}),
    defineField({
      name: 'nextLabel',
      title: 'Text of the "next" button',
      description: 'For example "Take the pledge". Used between screens of a guided form.',
      type: 'string',
      initialValue: 'Next',
      group: 'fields',
      hidden: ({parent}) => parent?.layout !== 'guided',
    }),
    defineField({
      name: 'footerLinks',
      title: 'Links under the form',
      description: 'For example the sweepstakes rules.',
      type: 'array',
      group: 'fields',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [defineField({name: 'label', type: 'string', validation: (r) => r.required()}), defineField({name: 'href', title: 'Web address', type: 'string', validation: (r) => r.required()})],
          preview: {select: {title: 'label', subtitle: 'href'}},
        }),
      ],
    }),
    defineField({
      name: 'fields',
      title: 'Questions',
      group: 'fields',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'formField',
          fields: [
            defineField({name: 'label', type: 'string', validation: (r) => r.required()}),
            defineField({
              name: 'type',
              type: 'string',
              initialValue: 'text',
              options: {
                list: [
                  {title: 'Short text', value: 'text'},
                  {title: 'Long text', value: 'textarea'},
                  {title: 'Email', value: 'email'},
                  {title: 'Phone', value: 'tel'},
                  {title: 'Number', value: 'number'},
                  {title: 'Date', value: 'date'},
                  {title: 'Choose a session date (from an event)', value: 'eventDate'},
                  {title: 'Dropdown (pick one)', value: 'select'},
                  {title: 'Radio buttons (pick one)', value: 'radio'},
                  {title: 'Checkboxes (pick many)', value: 'checkboxes'},
                  {title: 'Single checkbox (pledge / agreement)', value: 'checkbox'},
                  {title: 'Big buttons (pick one)', value: 'buttons'},
                  {title: 'Age button ("I am 21 or older")', value: 'age21'},
                  {title: 'Heading (display only)', value: 'heading'},
                  {title: 'Paragraph of text (display only)', value: 'note'},
                ],
              },
            }),
            defineField({
              name: 'options',
              title: 'Choices',
              type: 'array',
              of: [{type: 'string'}],
              hidden: ({parent}) => !['select', 'radio', 'checkboxes', 'buttons'].includes(parent?.type),
            }),
            defineField({
              name: 'event',
              title: 'Which event?',
              description: 'The event whose upcoming dates people choose from. Leave empty to use the event whose page shows this form.',
              type: 'reference',
              to: [{type: 'event'}],
              hidden: ({parent}) => parent?.type !== 'eventDate',
            }),
            defineField({name: 'required', type: 'boolean', initialValue: false}),
            defineField({name: 'half', title: 'Half width (sits next to the next question)', type: 'boolean', initialValue: false}),
            defineField({name: 'help', title: 'Help text', type: 'string'}),
            defineField({name: 'newStep', title: 'Start a new screen here (guided forms)', type: 'boolean', initialValue: false}),
          ],
          preview: {select: {title: 'label', subtitle: 'type'}},
        }),
      ],
    }),
    defineField({name: 'submitLabel', type: 'string', initialValue: 'Submit', group: 'fields'}),
    defineField({
      name: 'notifyTo',
      title: 'Send each submission to',
      description: 'Staff email addresses, for example help@teamcoalition.org',
      group: 'delivery',
      type: 'array',
      of: [{type: 'string', validation: (r) => r.email()}],
    }),
    defineField({name: 'notifySubject', title: 'Subject of the staff email', group: 'delivery', type: 'string'}),
    defineField({
      name: 'confirmationBody',
      title: 'Confirmation email to the person (leave empty for none)',
      description: 'Sent to the address they typed into the first Email question. Use {First name} style placeholders matching a question label.',
      group: 'delivery',
      type: 'text',
      rows: 8,
    }),
    defineField({name: 'confirmationSubject', title: 'Confirmation email subject', group: 'delivery', type: 'string'}),
    defineField({
      name: 'successMessage',
      title: 'Thank-you message (shown after submitting)',
      group: 'delivery',
      type: 'text',
      rows: 4,
      initialValue: 'Thank you! Your form has been submitted.',
    }),
    defineField({
      name: 'redirectUrl',
      title: 'Or send them to this page after submitting',
      description: 'Optional, for example /sweepstakes/rodeo-houston-thank-you',
      group: 'delivery',
      type: 'string',
    }),
    defineField({
      name: 'venueAccessKey',
      title: 'Venue access key',
      description:
        'Give a venue the link  https://<website>/entries/<Form ID>?key=<this key>  and they can see and download the entries of THIS form only. Change the key to cut off access.',
      group: 'delivery',
      type: 'string',
      initialValue: () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join(''),
      validation: (r) => r.min(16).warning('Use at least 16 characters so it cannot be guessed.'),
    }),
    defineField({name: 'store', title: 'Keep submissions in the Studio', type: 'boolean', initialValue: true, group: 'delivery'}),
  ],
  preview: {select: {title: 'title', subtitle: 'slug.current'}},
})
