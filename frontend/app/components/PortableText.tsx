/**
 * Renders Portable Text (the rich text stored in Sanity).
 * Includes support for the `htmlEmbed` block used for tables, buttons, FAQs, staff cards and videos
 * that were imported from the old WordPress site.
 */
import {isImageWithAsset} from '@sanity/image-url'
import {PortableText, type PortableTextComponents, type PortableTextBlock} from 'next-sanity'

import ResolvedLink from '@/app/components/ResolvedLink'
import FormClient from '@/app/components/FormClient'
import Image from '@/app/components/SanityImage'
import type {PublicForm} from '@/lib/forms'
import {rewriteMedia} from '@/lib/media'

const components: PortableTextComponents = {
  types: {
    image: ({value}) => {
      if (!isImageWithAsset(value)) {
        return null
      }
      return (
        <figure className="my-8">
          <Image value={value} alt={value.alt || ''} width={672} mode="cover" className="rounded-sm" />
        </figure>
      )
    },
    formEmbed: ({value}: {value: {form?: PublicForm | null}}) =>
      value?.form?.fields?.length ? <FormClient form={value.form} /> : null,
    htmlEmbed: ({value}: {value: {html?: string}}) => (
      <div className="embed" dangerouslySetInnerHTML={{__html: rewriteMedia(value?.html || '')}} />
    ),
  },
  marks: {
    link: ({children, value: link}) => {
      return <ResolvedLink link={link}>{children}</ResolvedLink>
    },
  },
}

export default function CustomPortableText({
  className,
  value,
}: {
  className?: string
  value: PortableTextBlock[]
}) {
  return (
    <div className={`prose ${className ?? ''}`}>
      <PortableText components={components} value={value} />
    </div>
  )
}
