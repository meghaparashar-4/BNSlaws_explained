import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../App.jsx'

export default function Glossary() {
  const { glossary } = useData()
  const [query, setQuery] = useState('')

  const entries = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return glossary
    return glossary.filter(
      (e) => e.term.toLowerCase().includes(q) || e.definition.toLowerCase().includes(q),
    )
  }, [glossary, query])

  // Group terms by first letter for an A–Z index
  const byLetter = useMemo(() => {
    const map = new Map()
    for (const e of entries) {
      const letter = e.term[0].toUpperCase()
      const list = map.get(letter) || []
      list.push(e)
      map.set(letter, list)
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b))
  }, [entries])

  return (
    <main>
      <h1 className="page-title">Glossary of legal terms</h1>
      <p className="page-intro">
        Definitions from Section 2 of the Sanhita, plus plain-language explainers
        for the concepts you will meet most often.
      </p>
      <input
        type="search"
        className="glossary-search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Filter terms… e.g. “good faith”, “document”"
        aria-label="Filter glossary"
      />

      <div className="letter-index">
        {byLetter.map(([letter]) => (
          <a key={letter} href={`#letter-${letter}`}>{letter}</a>
        ))}
      </div>

      {byLetter.map(([letter, items]) => (
        <section key={letter} id={`letter-${letter}`} className="glossary-group">
          <h2>{letter}</h2>
          {items.map((e) => (
            <div key={e.term} className="glossary-entry">
              <h3>
                {e.term}
                <Link to={`/section/${e.section}`} className="defined-in">
                  § {e.section}
                </Link>
              </h3>
              <p>{e.definition}</p>
            </div>
          ))}
        </section>
      ))}

      {entries.length === 0 && <p className="message">No terms match “{query}”.</p>}
    </main>
  )
}
