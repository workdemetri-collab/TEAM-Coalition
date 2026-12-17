import Link from 'next/link'

import {FD_LEAGUES} from '@/lib/fdlfdd'

/** Left-hand list of leagues, like the sweepstakes list on teamcoalition.org. */
export default function Side({current}: {current?: string}) {
  return (
    <nav className="fd-side" aria-label="Leagues">
      <h2>Leagues</h2>
      <ul>
        {FD_LEAGUES.map((l) => (
          <li key={l.slug}>
            <Link href={`/fdlfdd/${l.slug}`} aria-current={l.slug === current ? 'page' : undefined}>
              {l.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
