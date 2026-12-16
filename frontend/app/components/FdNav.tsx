'use client'

import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {useEffect, useState} from 'react'

import {FD_NAV, FD_UTILITY} from '@/lib/fdnav'
import {SITE_URL} from '@/lib/site'

export default function FdNav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [sub, setSub] = useState<number | null>(null)

  useEffect(() => {
    setOpen(false)
    setSub(null)
  }, [pathname])

  return (
    <header className="site fd-site">
      <div className="util">
        <div className="wrap">
          {FD_UTILITY.map((u) => (
            <a key={u.href} href={u.href} rel="noopener">
              {u.label}
            </a>
          ))}
        </div>
      </div>
      <div className="bar wrap">
        <Link className="logo fd-brand" href="/fdlfdd" aria-label="Fans Don't Let Fans Drive Drunk home">
          <strong>Fans Don&apos;t Let Fans Drive Drunk</strong>
          <span className="tag">A TEAM Coalition program</span>
        </Link>
        <nav className={`main${open ? ' open' : ''}`} id="nav" aria-label="Main">
          <ul>
            {FD_NAV.map((s, i) => (
              <li key={s.title} className={`top${sub === i ? ' open' : ''}`}>
                <Link className="tl" href={s.href}>
                  {s.title}
                </Link>
                <button
                  className="chev"
                  aria-label={`Toggle ${s.title} menu`}
                  aria-expanded={sub === i}
                  onClick={() => setSub(sub === i ? null : i)}
                />
                <div className="panel">
                  <div className="inner">
                    {s.groups.map((g) => (
                      <div className="col" key={g.title}>
                        <h3>{g.title}</h3>
                        <ul>
                          {g.links.map((l) => (
                            <li key={l.href}>
                              <Link href={l.href}>{l.label}</Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </li>
            ))}
            <li className="top mobonly">
              <a className="tl" href={SITE_URL + "/"} rel="noopener">
                TEAM Coalition
              </a>
            </li>
          </ul>
        </nav>
        <button className="burger" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>
          Menu
        </button>
      </div>
    </header>
  )
}
