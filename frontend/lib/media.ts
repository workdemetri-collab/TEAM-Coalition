// Photos are stored in Sanity. Only PDFs that haven't been moved yet still load from the old WordPress site.
// When teamcoalition.org is pointed at the new site, keep the old site on another address
// (for example https://old.teamcoalition.org) and set NEXT_PUBLIC_MEDIA_BASE to it in Vercel.
export const MEDIA_BASE = (process.env.NEXT_PUBLIC_MEDIA_BASE || 'https://teamcoalition.org').replace(/\/$/, '')

// Site logo (stored in Sanity).
export const LOGO_URL =
  'https://cdn.sanity.io/images/z38jqlwa/production/8042e3065259299970a836e169532ae7d5b04f8a-1195x1592.jpg?h=160&auto=format'

export const media = (path: string) => `${MEDIA_BASE}${path}`

/**
 * Point leftover /documents/... (PDF) URLs inside imported HTML at the media host, and ask Sanity for
 * photos no wider than 1200px (originals can be 2500px+, far larger than the page ever shows).
 */
export function rewriteMedia(html: string): string {
  return html
    .replace(/(["'(])(\/(?:wp-content\/uploads|documents)\/)/g, (_m, q: string, p: string) => `${q}${MEDIA_BASE}${p}`)
    .replace(/(https:\/\/cdn\.sanity\.io\/images\/[\w-]+\/[\w-]+\/[\w-]+\.(?:jpe?g|png|webp))\?auto=format(?=["'\s)])/g, '$1?auto=format&w=1200&q=80&fit=max')
}
