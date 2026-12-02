import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useData } from '../App.jsx'
import { searchSections } from '../search.js'
import { titleCase } from './Home.jsx'

const LAYOUTS = [
  { id: 'cards', label: '▦ Cards' },
  { id: 'list', label: '☰ List' },
  { id: 'tree', label: '🌳 Chapters' },
]

export default function Explore() {
  const { sections, chapters } = useData()
  const [params, setParams] = useSearchParams()
  const query = params.get('q') || ''
  const chapterFilter = params.get('chapter') || ''
  const groupFilter = params.get('group') || ''
  const [layout, setLayout] = useState('cards')

  const setParam = (key, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  // Groups present in the currently selected chapter (or all chapters)
  const groups = useMemo(() => {
    const inScope = chapterFilter
      ? sections.filter((s) => s.chapter === Number(chapterFilter))
      : sections
    return [...new Set(inScope.map((s) => s.group).filter(Boolean))].sort()
  }, [sections, chapterFilter])

  const results = useMemo(() => {
    let pool = sections
    if (chapterFilter) pool = pool.filter((s) => s.chapter === Number(chapterFilter))
    if (groupFilter) pool = pool.filter((s) => s.group === groupFilter)
    if (!query.trim()) return pool.map((s) => ({ section: s, snippet: null }))
    return searchSections(pool, query)
  }, [sections, query, chapterFilter, groupFilter])

  return (
    <main>
      <div className="explore-bar">
        <input
          type="search"
          autoFocus
          value={query}
          onChange={(e) => setParam('q', e.target.value)}
          placeholder="Search offences, terms or section numbers…"
          aria-label="Search sections"
        />
        <select
          value={chapterFilter}
          onChange={(e) => {
            setParam('chapter', e.target.value)
            setParam('group', '')
          }}
          aria-label="Filter by chapter"
        >
          <option value="">All chapters</option>
          {chapters.map((c) => (
            <option key={c.number} value={c.number}>
              Ch. {c.number}: {titleCase(c.title)}
            </option>
          ))}
        </select>
        <select
          value={groupFilter}
          onChange={(e) => setParam('group', e.target.value)}
          aria-label="Filter by topic"
        >
          <option value="">All topics</option>
          {groups.map((g) => (
            <option key={g} value={g}>{titleCase(g)}</option>
          ))}
        </select>
        <div className="layout-switch" role="tablist" aria-label="Layout">
          {LAYOUTS.map((l) => (
            <button
              key={l.id}
              role="tab"
              aria-selected={layout === l.id}
              className={layout === l.id ? 'active' : ''}
              onClick={() => setLayout(l.id)}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      <p className="result-count">
        {results.length} section{results.length === 1 ? '' : 's'}
        {query && <> matching “{query}”</>}
      </p>

      {layout === 'tree' ? (
        <ChapterTree
          chapters={chapters}
          results={results}
          activeChapter={chapterFilter}
        />
      ) : (
        <div className={layout === 'cards' ? 'card-grid' : 'list-rows'}>
          {results.map(({ section, snippet }) =>
            layout === 'cards' ? (
              <SectionCard key={section.number} section={section} query={query} />
            ) : (
              <SectionRow key={section.number} section={section} snippet={snippet} query={query} />
            ),
          )}
        </div>
      )}
    </main>
  )
}

function SectionCard({ section, query }) {
  return (
    <Link to={`/section/${section.number}${query ? `?q=${encodeURIComponent(query)}` : ''}`} className="section-card">
      <span className="card-number">Section {section.number}</span>
      <span className="card-title">{section.title}</span>
      <span className="card-meta">
        {titleCase(section.group || section.chapterTitle)}
      </span>
    </Link>
  )
}

function SectionRow({ section, snippet, query }) {
  return (
    <Link to={`/section/${section.number}${query ? `?q=${encodeURIComponent(query)}` : ''}`} className="section-row">
      <span className="row-number">{section.number}</span>
      <span className="row-body">
        <span className="row-title">{section.title}</span>
        {snippet && <span className="row-snippet">{snippet}</span>}
      </span>
      <span className="row-meta">{titleCase(section.group || section.chapterTitle)}</span>
    </Link>
  )
}

function ChapterTree({ chapters, results, activeChapter }) {
  const byChapter = useMemo(() => {
    const map = new Map()
    for (const r of results) {
      const list = map.get(r.section.chapter) || []
      list.push(r.section)
      map.set(r.section.chapter, list)
    }
    return map
  }, [results])

  const visible = activeChapter
    ? chapters.filter((c) => c.number === Number(activeChapter))
    : chapters

  return (
    <div className="chapter-tree">
      {visible.map((c) => {
        const secs = byChapter.get(c.number) || []
        if (secs.length === 0) return null
        return (
          <details key={c.number} open={Boolean(activeChapter)}>
            <summary>
              <strong>Chapter {c.number} — {titleCase(c.title)}</strong>
              <span>{secs.length} sections</span>
            </summary>
            <ul>
              {secs.map((s) => (
                <li key={s.number}>
                  <Link to={`/section/${s.number}`}>
                    <span className="row-number">{s.number}</span> {s.title}
                  </Link>
                  {s.group && <em> · {titleCase(s.group)}</em>}
                </li>
              ))}
            </ul>
          </details>
        )
      })}
    </div>
  )
}
