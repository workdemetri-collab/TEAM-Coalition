import Link from 'next/link'

import DateComponent from '@/app/components/Date'
import {sanityFetch} from '@/sanity/lib/live'
import {latestPostsQuery} from '@/sanity/lib/queries'

const MEMBERS = [
  ['https://cdn.sanity.io/images/z38jqlwa/production/ba5b089eeaa668a37ffdef2c05148667bc74aede-150x150.png', 'Anheuser-Busch'],
  ['https://cdn.sanity.io/images/z38jqlwa/production/7fd7b93a234e9fe0bb1ca34721df57f5fd624159-150x150.jpg', 'Aramark'],
  ['https://cdn.sanity.io/images/z38jqlwa/production/fcd0d96de2b31b450a910907355ca26cd063adca-150x150.jpg', 'Beer Institute'],
  ['https://cdn.sanity.io/images/z38jqlwa/production/7d5b6b87534e29648d03f0ccdfd15592f04c9fa8-150x150.jpg', 'Brown-Forman'],
  ['https://cdn.sanity.io/images/z38jqlwa/production/2f3576a6754423df21905313e830503798febc95-150x150.jpg', 'Constellation Brands'],
  ['https://cdn.sanity.io/images/z38jqlwa/production/8c3b95c9a9659d20cfa731e1489cf423a6c34d64-150x150.jpg', 'Heineken USA'],
  ['https://cdn.sanity.io/images/z38jqlwa/production/7e13e79096a0bc9b4bf294c5d53bd8d840d46407-150x150.jpg', 'IAVM'],
  ['https://cdn.sanity.io/images/z38jqlwa/production/a61e2a218a49bdec9491f59aae8dcd322ef85b1a-150x150.webp', 'Legends'],
  ['https://cdn.sanity.io/images/z38jqlwa/production/3117ff1b877dcd2f34b97e7862d5eccd23ff3350-150x150.jpg', 'Live Nation'],
  ['https://cdn.sanity.io/images/z38jqlwa/production/3e6d52b37744a225d509bc136b9ab77762f058c4-150x150.jpg', 'MLS'],
  ['https://cdn.sanity.io/images/z38jqlwa/production/064e68e2844e041c957ebbfb5fa26efff61a05dd-150x150.jpg', 'NASCAR'],
  ['https://cdn.sanity.io/images/z38jqlwa/production/b8000726430b264b25b443fe3f34b9cbbe5c59be-150x150.jpg', 'NBA'],
  ['https://cdn.sanity.io/images/z38jqlwa/production/94847cf539d20d75d4c826ed326d2592aca418c0-150x150.png', 'NBWA'],
  ['https://cdn.sanity.io/images/z38jqlwa/production/c8d3301bd66af2a7897768283feaefb8299c02ae-150x150.png', 'NCAA'],
  ['https://cdn.sanity.io/images/z38jqlwa/production/1194013d141a4959a95556532f36e173a8990dfc-150x150.jpg', 'NFL'],
  ['https://cdn.sanity.io/images/z38jqlwa/production/de8a312943b81b839d00007ced56d447131e4bf4-150x150.jpg', 'NHL'],
  ['https://cdn.sanity.io/images/z38jqlwa/production/fb8493d98d86012217899773efaea12f11661f0d-150x150.png', 'OVG'],
  ['https://cdn.sanity.io/images/z38jqlwa/production/6e64beba59d5ac1b0642a112d1b8881b0abb9ca9-150x150.jpg', 'SMA'],
]

const LEAGUES = [
  ['NFL', '/sweepstakes/nfl'],
  ['NBA', '/sweepstakes/nba'],
  ['NHL', '/sweepstakes/nhl'],
  ['MLB', '/sweepstakes/baseball'],
  ['MLS', '/sweepstakes/mls'],
  ['NASCAR', '/sweepstakes/nascar'],
  ['NCAA', '/sweepstakes/ncaa'],
  ['Live Nation', '/sweepstakes/live-nation'],
]

type LatestPost = {_id: string; title: string; slug: string; excerpt?: string | null; date?: string | null}

export default async function HomePage() {
  const {data} = await sanityFetch({query: latestPostsQuery, params: {limit: 3}})
  const posts = (data || []) as unknown as LatestPost[]

  return (
    <>
      <section className="hero ph hero-bg">
        <div className="wrap">
          <div className="eyebrow">Sports &amp; entertainment alcohol management</div>
          <h1>Responsible hospitality starts here.</h1>
          <p className="lead">We help venues train every employee and reward fans who make responsible choices.</p>
          <div className="paths">
            <Link className="path" href="/training">
              <b>I run a venue</b>
              <span>Training, certification and prices</span>
            </Link>
            <Link className="path" href="/fan-education-101">
              <b>I’m a fan</b>
              <span>Take the pledge and win big</span>
            </Link>
            <Link className="path" href="/about/membership-benefits">
              <b>I’m a partner</b>
              <span>Join the coalition</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="statsbar" aria-label="TEAM Coalition by the numbers">
        <div className="wrap">
          <div className="statsrow">
            <div>
              <b>250,000+</b>
              <span>fans pledged to be responsible in FY 2025</span>
            </div>
            <div>
              <b>39,967</b>
              <span>employees certified in FY 2025</span>
            </div>
            <div>
              <b>142</b>
              <span>venues in 36 states with TEAM-certified staff</span>
            </div>
            <div>
              <b>170</b>
              <span>new certified TEAM trainers in FY 2025</span>
            </div>
          </div>
          <p className="src">
            Source: <Link href="/news/annual-reports">TEAM Coalition FY 2025 Annual Report</Link>
          </p>
        </div>
      </section>

      <section className="pad-lg tone-dark">
        <div className="wrap vgrid">
          <div>
            <div className="eyebrow">TEAM Training Introduction Video 2026</div>
            <h2>See how TEAM Training works.</h2>
            <p>A short introduction to certifying your trainers and your event-day staff.</p>
            <Link className="btn" href="/training">
              Explore training
            </Link>
          </div>
          <div className="video">
            <iframe
              src="https://www.youtube.com/embed/9ZmWGIvQUi0?si=20uj4rqIpzGnVzrI"
              title="TEAM Training Introduction Video 2026"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        </div>
      </section>

      <section className="split">
        <div className="ph venue" role="img" aria-label="Venue staff serving guests" />
        <div>
          <div className="eyebrow">Training</div>
          <h2>Every employee, trained and certified.</h2>
          <p>
            TEAM Training prepares managers to train servers and event-day staff. Independent third-party grading supports a
            “reasonable efforts” defense.
          </p>
          <Link className="btn" href="/training">
            Explore training
          </Link>
        </div>
      </section>

      <section className="split flip tone-dark">
        <div className="ph fans" role="img" aria-label="Fans at a stadium" />
        <div>
          <div className="eyebrow">Fan programs</div>
          <h2>Make the pledge. Win the trip.</h2>
          <p>
            Fans who pledge to be responsible drinkers or designated drivers earn a chance to follow their team to a
            championship or all-star event.
          </p>
          <Link className="btn gold" href="/fan-education-101">
            See fan programs
          </Link>
        </div>
      </section>

      <section className="band tone-white">
        <div className="wrap">
          <h2>How training works</h2>
          <div className="cards steps">
            <div className="card">
              <h3>Managers become trainers</h3>
              <p>Attend a train-the-trainer Instructor Development Program.</p>
            </div>
            <div className="card">
              <h3>Trainers certify employees</h3>
              <p>Teach everyone working an event, in person or online.</p>
            </div>
            <div className="card">
              <h3>TEAM grades and tracks</h3>
              <p>Independent grading and reporting for every employee.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="tone-dark">
        <div className="wrap pad">
        <h2>Latest news</h2>
        <div className="cards">
          {posts.map((p) => (
            <article className="card" key={p._id}>
              {p.date && (
                <div className="meta">
                  <DateComponent dateString={p.date} />
                </div>
              )}
              <h3>
                <Link href={`/posts/${p.slug}`}>{p.title}</Link>
              </h3>
              {p.excerpt && <p>{p.excerpt.slice(0, 130)}…</p>}
            </article>
          ))}
        </div>
        <p>
          <Link className="btn alt" href="/news">
            All news
          </Link>
        </p>
        </div>
      </section>

      <section className="band tone-dark">
        <div className="wrap center">
          <h2>Sweepstakes with your favorite leagues</h2>
          <div className="chips linkchips">
            {LEAGUES.map(([name, href]) => (
              <Link key={href} href={href}>
                {name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap pad">
        <h2>Our members and partners</h2>
        <p className="lead">Leagues, venues, concessionaires and the beer industry working together.</p>
        <div className="logos">
          {MEMBERS.map(([path, name]) => (
            <Link key={path} href="/about/members-and-partners" tabIndex={-1}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={path} alt={name} loading="lazy" />
            </Link>
          ))}
        </div>
        <p style={{marginTop: 24}}>
          <Link className="btn alt" href="/about/members-and-partners">
            See all members
          </Link>
        </p>
      </section>

      <section className="cta">
        <div className="wrap">
          <h2>Bring TEAM to your venue.</h2>
          <p>Tell us about your team, league or facility.</p>
          <Link className="btn gold" href="/contact">
            Contact us
          </Link>
        </div>
      </section>
    </>
  )
}
