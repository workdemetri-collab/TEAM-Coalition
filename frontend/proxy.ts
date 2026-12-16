import {NextResponse, type NextRequest} from 'next/server'

import redirects from './redirects.json'

// ~1,100 permanent redirects from the old WordPress addresses to the new ones.
// (Done here instead of next.config.ts because Vercel limits config redirects to about 1,000.)
const map = redirects as Record<string, string>

// The "Fans Don't Let Fans Drive Drunk" site is part of this project. It is served at /fdlfdd, and also
// at the domains below (once they are pointed at the project), where the /fdlfdd part is hidden.
const FD_HOSTS = (process.env.FDLFDD_HOSTS || 'fansdontletfansdrivedrunk.org,www.fansdontletfansdrivedrunk.org,fdlfdd.teamcoalition.org')
  .split(',')
  .map((h) => h.trim().toLowerCase())
  .filter(Boolean)

export function proxy(request: NextRequest) {
  const {pathname} = request.nextUrl
  const host = (request.headers.get('host') || '').split(':')[0].toLowerCase()
  const onFdHost = FD_HOSTS.includes(host)
  const onFdPath = pathname === '/fdlfdd' || pathname.startsWith('/fdlfdd/')

  if (onFdHost || onFdPath) {
    const headers = new Headers(request.headers)
    headers.set('x-fd', '1')
    if (onFdHost) {
      const url = request.nextUrl.clone()
      if (onFdPath) {
        // Hide the /fdlfdd prefix on its own domain
        url.pathname = pathname.replace(/^\/fdlfdd/, '') || '/'
        return NextResponse.redirect(url, 308)
      }
      url.pathname = '/fdlfdd' + (pathname === '/' ? '' : pathname)
      return NextResponse.rewrite(url, {request: {headers}})
    }
    return NextResponse.next({request: {headers}})
  }

  const key = pathname.length > 1 ? pathname.replace(/\/+$/, '').toLowerCase() : pathname
  const to = map[key]
  if (to) {
    const url = request.nextUrl.clone()
    const [path, query] = to.split('?')
    url.pathname = path
    url.search = query ? `?${query}` : ''
    return NextResponse.redirect(url, 301)
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next|api|favicon.ico|images|.*\\..*).*)'],
}
