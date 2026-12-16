import type {FdSeason} from '@/lib/fdlfdd'

const fmt = (n?: number | null) => (n == null ? '—' : n.toLocaleString('en-US'))
const total = (s: FdSeason) => s.total ?? (s.rows || []).reduce((a, r) => a + (r.value || 0), 0)

/** Horizontal bars for one season, biggest first. */
export function Bars({season}: {season: FdSeason}) {
  const rows = [...(season.rows || [])].sort((a, b) => (b.value || 0) - (a.value || 0))
  const max = Math.max(1, ...rows.map((r) => r.value || 0))
  return (
    <ol className="fd-bars">
      {rows.map((r) => (
        <li key={r._key || r.team}>
          <span className="name">{r.team}</span>
          <span className="bar">
            <i style={{width: `${Math.max(1, ((r.value || 0) / max) * 100)}%`, background: r.color || 'var(--fd-accent)'}} />
          </span>
          <b>{fmt(r.value)}</b>
        </li>
      ))}
    </ol>
  )
}

export function Table({season}: {season: FdSeason}) {
  const rows = [...(season.rows || [])].sort((a, b) => (b.value || 0) - (a.value || 0))
  if (!rows.length) return <p className="fd-muted">Team-by-team numbers for this season are not available.</p>
  return (
    <table className="fd-table">
      <thead>
        <tr>
          <th>Team</th>
          <th>Pledges</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r._key || r.team}>
            <td>{r.team}</td>
            <td>{fmt(r.value)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function SeasonTotal({season}: {season: FdSeason}) {
  const t = total(season)
  return t ? <span>{fmt(t)}</span> : null
}
