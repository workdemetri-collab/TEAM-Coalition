import {revalidatePath} from 'next/cache'
import type {NextRequest} from 'next/server'
import {parseBody} from 'next-sanity/webhook'

// Sanity calls this whenever content is published, so the public site updates right away.
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET
  if (!secret) return new Response('Missing SANITY_REVALIDATE_SECRET', {status: 500})

  const {isValidSignature} = await parseBody<{_type?: string}>(req, secret, true)
  if (!isValidSignature) return new Response('Invalid signature', {status: 401})

  revalidatePath('/', 'layout')
  return Response.json({revalidated: true, at: new Date().toISOString()})
}
