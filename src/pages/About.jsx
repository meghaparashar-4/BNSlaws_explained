import { useData } from '../App.jsx'

export default function About() {
  const { sections } = useData()
  return (
    <main className="about">
      <h1 className="page-title">About this project</h1>
      <p>
        BNS Explorer is a free, open-source website that makes the Bharatiya Nyaya
        Sanhita, 2023 searchable and understandable. It contains the full text of all{' '}
        {sections.length} sections arranged by chapter, a glossary of defined terms,
        and a timeline of updates.
      </p>

      <h2>Source of the text</h2>
      <p>
        The section text on this site is digitised from the Bharatiya Nyaya Sanhita
        Bill, 2023 (Bill No. 121 of 2023) as introduced in the Lok Sabha. Minor
        differences exist between the Bill and the Act as enacted and commenced on
        1 July 2024 (for example, the enacted Act has 358 sections). Always verify
        against the official Gazette copy for legal work.
      </p>

      <h2>Disclaimer</h2>
      <p>
        This site is an educational reference, not legal advice. Laws change, and
        court interpretation matters. For any real legal issue, consult a licensed
        advocate.
      </p>

      <h2>Open source</h2>
      <p>
        Built with React and Vite. The full source code and the data pipeline that
        extracts the text from the official PDF are on GitHub — contributions and
        corrections are welcome.
      </p>
    </main>
  )
}
