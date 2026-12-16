import {fdHtml, type FdBlock} from '@/lib/fdlfdd'

const URL_RE = /(https?:\/\/[^\s)]+)/g
const linkify = (text: string) =>
  text.split(URL_RE).map((part, i) =>
    i % 2 ? (
      <a key={i} href={part} target="_blank" rel="noopener noreferrer">
        {part.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
      </a>
    ) : (
      part
    ),
  )
const lines = (v?: string) =>
  (v || '').split('\n').map((l, i, a) => (
    <span key={i}>
      {linkify(l)}
      {i < a.length - 1 && <br />}
    </span>
  ))

export default function Blocks({blocks}: {blocks?: FdBlock[]}) {
  return (
    <>
      {(blocks || []).map((b) => {
        switch (b._type) {
          case 'fdGroup':
            return (
              <div key={b._key} className="fd-group">
                {b.heading && <h4>{b.heading}</h4>}
                <dl>
                  {(b.items || []).map((it, i) => (
                    <div key={i}>
                      <dt>{it.label}</dt>
                      <dd>{lines(it.value)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )
          case 'fdTable':
            return (
              <div key={b._key} className="fd-group">
                {b.heading && <h4>{b.heading}</h4>}
                <table className="fd-table">
                  {(b.headLabel || b.headValue) && (
                    <thead>
                      <tr>
                        <th>{b.headLabel}</th>
                        <th>{b.headValue}</th>
                      </tr>
                    </thead>
                  )}
                  <tbody>
                    {(b.rows || []).map((r, i) => (
                      <tr key={i}>
                        <td>{(r.label || '').replace(/:$/, '')}</td>
                        <td>{r.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          case 'fdList':
            return (
              <div key={b._key} className="fd-group">
                {b.heading && <h4>{b.heading}</h4>}
                <ul className="fd-bullets">
                  {(b.items || []).map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </div>
            )
          case 'fdHtml':
            return <div key={b._key} className="fd-html" dangerouslySetInnerHTML={{__html: fdHtml(b.html)}} />
          default:
            return null
        }
      })}
    </>
  )
}
