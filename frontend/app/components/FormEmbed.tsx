import FormClient from '@/app/components/FormClient'
import type {PublicForm} from '@/lib/forms'
import {sanityFetch} from '@/sanity/lib/live'

/** Loads a form (questions only, never staff emails) and shows it. */
export default async function FormEmbed({formId}: {formId: string}) {
  const {data} = await sanityFetch({
    query: `*[_type == "form" && _id == $id][0]{_id, title, intro, submitLabel, fields}`,
    params: {id: formId},
  })
  const form = data as PublicForm | null
  if (!form?.fields?.length) return null
  return <FormClient form={form} />
}
