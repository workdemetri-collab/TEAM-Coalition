'use client'

import {useState} from 'react'
import type {FdSeason} from '@/lib/fdlfdd'

const Logo = ({src}: {src?: string}) =>
  src ? (
    <span className="fd-logo">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" loading="lazy" />
    </span>
  ) : (
    <span className="fd-logo empty" />
  )

const fmt = (n?: number | null) => (n == null ? '—' : n.toLocaleString('en-US'))

/** Standings as a leaderboard: season buttons, a big total, the top three up front, then a ranked list. */
export default function StandingsBoard({seasons, league, logos = {}}: {seasons: FdSeason[]; league: string; logos?: Record<string, string>}) {
  const ordered = [...seasons].sort((a, b) => Number(b.current) - Number(a.current) || String(b.year).localeCompare(String(a.year)))
  const [i, setI] = useState(0)
  const season = ordered[i]
  if (!season) return null

  const rows = [...(season.rows || [])].filter((r) => r.team).sort((a, b) => (b.value || 0) - (a.value || 0))
  const sum = rows.reduce((a, r) => a + (r.value || 0), 0)
  const total = season.total ?? (sum || null)
  const top = rows.slice(0, 3)
  const rest = rows.slice(3)

  return (
    <div className="fd-board">
      {ordered.length > 1 && (
        <div className="fd-seasons" role="tablist" aria-label="Season">
          {ordered.map((s, n) => (
            <button key={s._key} type="button" role="tab" aria-selected={n === i} onClick={() => setI(n)}>
              {s.year}
              {s.current ? <small>Current</small> : null}
            </button>
          ))}
        </div>
      )}

      <div className="fd-total">
        <b>{fmt(total)}</b>
        <span>
          responsible fan {total === 1 ? 'pledge' : 'pledges'} reported in {season.year}
          {league ? ` · ${league.toUpperCase()}` : ''}
        </span>
      </div>

      {rows.length === 0 ? (
        <p className="fd-muted">Team-by-team numbers for this season are not available.</p>
      ) : (
        <>
          <ol className="fd-podium">
            {top.map((r, n) => (
              <li key={r._key || r.team} style={{'--c': r.color || 'var(--fd-accent)'} as React.CSSProperties}>
                <span className="rank">{n + 1}</span>
                <Logo src={logos[r.team]} />
                <span className="team">{r.team}</span>
                <b>{fmt(r.value)}</b>
                {sum > 0 && <em>{Math.round(((r.value || 0) / sum) * 100)}% of all pledges</em>}
              </li>
            ))}
          </ol>
          {rest.length > 0 && (
            <ol className="fd-rank" start={4}>
              {rest.map((r, n) => (
                <li key={r._key || r.team} style={{'--c': r.color || 'var(--fd-accent)'} as React.CSSProperties}>
                  <span className="rank">{n + 4}</span>
                  <Logo src={logos[r.team]} />
                  <span className="team">{r.team}</span>
                  <b>{fmt(r.value)}</b>
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </div>
  )
}
