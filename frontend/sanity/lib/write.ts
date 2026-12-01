import 'server-only'
import {createClient} from 'next-sanity'

import {apiVersion, dataset, projectId} from '@/sanity/lib/api'

/** Server-only client that can read private form settings and save submissions. */
export function getWriteClient() {
  const token = process.env.SANITY_API_WRITE_TOKEN
  if (!token) throw new Error('Missing SANITY_API_WRITE_TOKEN')
  return createClient({projectId, dataset, apiVersion, token, useCdn: false, perspective: 'published'})
}
