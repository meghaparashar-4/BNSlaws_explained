import { useMemo } from 'react'
import { useData } from '../App.jsx'

export default function Updates() {
  const { updates } = useData()

  const sorted = useMemo(
    () => [...updates].sort((a, b) => b.date.localeCompare(a.date)),
    [updates],
  )

  return (
    <main>
      <h1 className="page-title">New updates & milestones</h1>
      <p className="page-intro">
        Amendments, commencement dates and notable changes to the Bharatiya Nyaya
        Sanhita. Newest first.
      </p>

      <div className="timeline">
        {sorted.map((u) => (
          <article key={u.date + u.title} className="timeline-item">
            <div className="timeline-date">{formatDate(u.date)}</div>
            <div className="timeline-body">
              <h2>{u.title}</h2>
              <p>{u.summary}</p>
              {u.source && (
                <a href={u.source} target="_blank" rel="noreferrer">
                  Official source ↗
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </main>
  )
}

function formatDate(iso) {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}
