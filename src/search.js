// Hand-rolled full-text search over the sections.
// Scoring: a section must contain EVERY query term; it is then ranked by
// weighted matches — section number > title > group/chapter > body text.

const TOKEN_RE = /[a-z0-9]+/g

function tokenize(text) {
  return (text.toLowerCase().match(TOKEN_RE) || [])
}

// small, common English words that add noise to legal-text search
const STOPWORDS = new Set(['the', 'and', 'for', 'with', 'shall', 'any', 'whoever', 'section',
  'punished', 'punishment', 'under', 'this', 'that', 'from', 'which', 'have', 'been',
  'person', 'offence', 'act', 'such', 'their', 'thereof', 'where', 'when', 'than', 'then'])

export function parseQuery(query) {
  return tokenize(query).filter((t) => !STOPWORDS.has(t) || /^\d+$/.test(t))
}

export function searchSections(sections, query, limit = 60) {
  const terms = parseQuery(query)
  if (terms.length === 0) return []

  // Exact section-number lookup: "101" or "section 101"
  const numMatch = query.toLowerCase().match(/(?:section\s+)?(\d{1,3})\b/)
  const wantedNumber = numMatch ? parseInt(numMatch[1], 10) : null

  const results = []
  for (const s of sections) {
    if (wantedNumber !== null && s.number === wantedNumber) {
      results.push({ section: s, score: 1000, snippet: makeSnippet(s.text, terms) })
      continue
    }
    const titleTokens = tokenize(`${s.title} ${s.group} ${s.chapterTitle}`)
    const bodyTokens = tokenize(s.text)
    const titleSet = new Set(titleTokens)
    const bodySet = new Set(bodyTokens)

    if (!terms.every((t) => titleSet.has(t) || bodySet.has(t))) continue

    let score = 0
    for (const t of terms) {
      if (titleSet.has(t)) score += t.length >= 4 ? 20 : 8
      if (bodySet.has(t)) score += 1
    }
    results.push({ section: s, score, snippet: makeSnippet(s.text, terms) })
  }

  results.sort((a, b) => b.score - a.score || a.section.number - b.section.number)
  return results.slice(0, limit)
}

// Grab ~220 chars centred on the first matching term, for result previews.
function makeSnippet(text, terms) {
  const lower = text.toLowerCase()
  let pos = -1
  for (const t of terms) {
    const p = lower.indexOf(t)
    if (p !== -1 && (pos === -1 || p < pos)) pos = p
  }
  if (pos === -1) return text.slice(0, 220)
  const start = Math.max(0, pos - 80)
  const end = Math.min(text.length, pos + 140)
  return (start > 0 ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '')
}
