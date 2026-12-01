// Public site address and basic site facts.
// Single place that decides the public address of the site (used for canonical links, sitemap, robots, JSON-LD).
// Set NEXT_PUBLIC_SITE_URL in Vercel once teamcoalition.org points here.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'https://team-coalition.vercel.app')
).replace(/\/$/, '')

export const SITE_NAME = 'TEAM Coalition'
export const SITE_DESCRIPTION =
  'Training and fan programs that make responsible alcohol service part of great hospitality at sports and entertainment venues.'
