// Loads the static JSON datasets once and caches them.
// On GitHub Pages the site lives under a sub-path, so we prefix with BASE_URL.

const cache = {}

async function loadJSON(name) {
  if (!cache[name]) {
    const res = await fetch(`${import.meta.env.BASE_URL}data/${name}.json`)
    if (!res.ok) throw new Error(`Could not load ${name}.json`)
    cache[name] = await res.json()
  }
  return cache[name]
}

export const loadSections = () => loadJSON('sections')
export const loadChapters = () => loadJSON('chapters')
export const loadGlossary = () => loadJSON('glossary')
export const loadUpdates = () => loadJSON('updates')

export async function loadAll() {
  const [sections, chapters, glossary, updates] = await Promise.all([
    loadSections(), loadChapters(), loadGlossary(), loadUpdates(),
  ])
  return { sections, chapters, glossary, updates }
}
