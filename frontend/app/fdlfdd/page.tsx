import type {Metadata} from 'next'
import Link from 'next/link'

import {sanityFetch} from '@/sanity/lib/live'
import {FD_LEAGUES, leaguesQuery} from '@/lib/fdlfdd'

export const metadata: Metadata = {
  title: "Fans Don't Let Fans Drive Drunk",
  description: "TEAM Coalition's responsible fan program across professional sports, motorsports, concerts and college.",
  alternates: {canonical: '/fdlfdd'},
}

export default async function FdHome() {
  const {data} = await sanityFetch({query: leaguesQuery})
  const fromCms = (data || []) as {slug: string; title: string; intro?: string}[]
  const leagues = fromCms.length ? fromCms : FD_LEAGUES
  return (
    <div className="fd">
      <section className="fd-hero">
        <div className="wrap">
          <p className="fd-eyebrow">A TEAM Coalition program</p>
          <h1>Fans Don&apos;t Let Fans Drive Drunk</h1>
          <p className="fd-lead">
            The most recognizable drunk driving prevention message in sports and entertainment, carried by teams, venues and fans
            across the country. Choose a league to see its teams, policies, training and standings.
          </p>
        </div>
      </section>
      <section className="wrap fd-section">
        <h2>Explore our sports &amp; event partnerships</h2>
        <ul className="fd-leagues">
          {leagues.map((l) => (
            <li key={l.slug}>
              <Link href={`/fdlfdd/${l.slug}`}>
                <strong>{l.title}</strong>
                <span>Teams &amp; venues →</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
