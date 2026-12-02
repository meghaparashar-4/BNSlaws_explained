import { useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useData } from '../App.jsx'
import { titleCase } from './Home.jsx'

export default function SectionPage() {
  const { sections } = useData()
  const { number } = useParams()
  const [params] = useSearchParams()
  const query = params.get('q') || ''
  const [copied, setCopied] = useState(false)

  const num = parseInt(number, 10)
  const section = sections.find((s) => s.number === num)
  const prev = sections.find((s) => s.number === num - 1)
  const next = sections.find((s) => s.number === num + 1)

  const highlightTerms = useMemo(
    () => query.toLowerCase().split(/\s+/).filter((t) => t.length > 2),
    [query],
  )

  if (!section) return <main className="message">Section {number} not found.</main>

  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  // Paragraphs: the parser kept a line break before each sub-clause "(1)"/"(a)"
  const paragraphs = section.text.split('\n').filter(Boolean)

  return (
    <main className="section-page">
      <nav className="breadcrumb">
        <Link to={`/explore?chapter=${section.chapter}`}>
          Chapter {section.chapter}: {titleCase(section.chapterTitle)}
        </Link>
        {section.group && <span> · {titleCase(section.group)}</span>}
      </nav>

      <header className="section-header">
        <h1>
          <span className="section-badge">Section {section.number}</span>
          {section.title}
        </h1>
        <div className="section-actions">
          <button onClick={copyLink} className="ghost-btn">
            {copied ? 'Copied!' : 'Copy link'}
          </button>
        </div>
      </header>

      <article className="section-text">
        {paragraphs.map((p, i) => (
          <p key={i}>{highlight(p, highlightTerms)}</p>
        ))}
      </article>

      {query && (
        <p className="highlight-note">
          Highlighting matches for “{query}”.{' '}
          <Link to={`/explore?q=${encodeURIComponent(query)}`}>← back to results</Link>
        </p>
      )}

      <nav className="prev-next">
        {prev ? (
          <Link to={`/section/${prev.number}`} className="nav-prev">
            ← {prev.number}. {truncate(prev.title, 60)}
          </Link>
        ) : <span />}
        {next ? (
          <Link to={`/section/${next.number}`} className="nav-next">
            {next.number}. {truncate(next.title, 60)} →
          </Link>
        ) : <span />}
      </nav>
    </main>
  )
}

// Wrap occurrences of any term in <mark>, case-insensitive.
function highlight(text, terms) {
  if (terms.length === 0) return text
  const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const re = new RegExp(`(${escaped.join('|')})`, 'gi')
  const parts = text.split(re)
  return parts.map((part, i) =>
    re.test(part) ? <mark key={i}>{part}</mark> : part,
  )
}

function truncate(s, n) {
  return s.length > n ? s.slice(0, n - 1) + '…' : s
}
