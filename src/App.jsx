import { createContext, useContext, useEffect, useState } from 'react'
import { Routes, Route, NavLink, Link } from 'react-router-dom'
import { loadAll } from './api.js'
import Home from './pages/Home.jsx'
import Explore from './pages/Explore.jsx'
import SectionPage from './pages/SectionPage.jsx'
import Glossary from './pages/Glossary.jsx'
import Updates from './pages/Updates.jsx'
import About from './pages/About.jsx'

const DataContext = createContext(null)
export const useData = () => useContext(DataContext)

export default function App() {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark')

  useEffect(() => {
    loadAll().then(setData).catch((e) => setError(e.message))
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])

  if (error) return <main className="message">Failed to load data: {error}</main>
  if (!data) return <main className="message">Loading the Sanhita…</main>

  return (
    <DataContext.Provider value={data}>
      <header className="site-header">
        <Link to="/" className="brand">
          <span className="brand-mark">§</span> BNS Explorer
        </Link>
        <nav>
          <NavLink to="/">Home</NavLink>
          <NavLink to="/explore">Explore</NavLink>
          <NavLink to="/glossary">Glossary</NavLink>
          <NavLink to="/updates">Updates</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
        <button
          className="theme-toggle"
          onClick={() => setDark((d) => !d)}
          aria-label="Toggle dark mode"
          title="Toggle dark mode"
        >
          {dark ? '☀' : '☾'}
        </button>
      </header>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/section/:number" element={<SectionPage />} />
        <Route path="/glossary" element={<Glossary />} />
        <Route path="/updates" element={<Updates />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<main className="message">Page not found.</main>} />
      </Routes>

      <footer className="site-footer">
        <p>
          Open-source educational project · Text based on the Bharatiya Nyaya Sanhita
          Bill, 2023 as introduced in the Lok Sabha · Not legal advice.
        </p>
      </footer>
    </DataContext.Provider>
  )
}
