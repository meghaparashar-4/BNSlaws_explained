import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useData } from '../App.jsx'

export default function Home() {
  const { sections, chapters } = useData()
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const submit = (e) => {
    e.preventDefault()
    navigate(query.trim() ? `/explore?q=${encodeURIComponent(query.trim())}` : '/explore')
  }

  return (
    <main>
      <section className="hero">
        <h1>Understand the Bharatiya Nyaya Sanhita</h1>
        <p>
          India's new penal code, explained. Search all {sections.length} sections,
          browse by chapter, and look up legal terms — free and open-source.
        </p>
        <form className="hero-search" onSubmit={submit}>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Try "murder", "dowry", "theft" or a section number like 101'
            aria-label="Search the Sanhita"
          />
          <button type="submit">Search</button>
        </form>
        <div className="hero-links">
          <Link to="/explore">Browse all sections →</Link>
          <Link to="/glossary">Legal glossary →</Link>
          <Link to="/updates">What's new →</Link>
        </div>
      </section>

      <section className="stats">
        <Stat value={sections.length} label="Sections" />
        <Stat value={chapters.length} label="Chapters" />
        <Stat value="163 yrs" label="IPC replaced" />
        <Stat value="1 Jul 2024" label="In force since" />
      </section>

      <section>
        <h2 className="section-heading">Browse by chapter</h2>
        <div className="chapter-grid">
          {chapters.map((c) => (
            <Link
              key={c.number}
              to={`/explore?chapter=${c.number}`}
              className="chapter-card"
            >
              <span className="chapter-num">Chapter {c.number}</span>
              <span className="chapter-title">{titleCase(c.title)}</span>
              <span className="chapter-range">
                Sections {c.sectionStart}–{c.sectionEnd}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  )
}

function Stat({ value, label }) {
  return (
    <div className="stat">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  )
}

export function titleCase(s) {
  return s.toLowerCase().replace(/(^|\s)([a-z])/g, (_, a, b) => a + b.toUpperCase())
}
