import { profile, sections } from '../data/portfolio'
import { useGame } from '../store/game'
import { SectionContent } from './SectionContent'

/** Clean, scrollable version of the same content (no WebGL needed). */
export function Fallback2D({ canPlay }: { canPlay: boolean }) {
  const setMode = useGame((s) => s.setMode)
  const rest = sections.filter((s) => s.id !== 'hero')
  return (
    <div className="flat">
      <header className="flat-hero">
        <p className="pixel flat-kicker">SAMEER'S DRIVE</p>
        <h1>{profile.name}</h1>
        <p className="flat-headline">{profile.headline}</p>
        <p className="flat-summary">{profile.summary}</p>
        <div className="links">
          <a className="btn btn-primary" href={profile.resume} download="Shaik_Sameer_Ahamad_Resume.pdf">
            Download Resume
          </a>
          <a className="btn" href={`mailto:${profile.email}`}>
            Email
          </a>
          <a className="btn" href={profile.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          {canPlay && (
            <button className="btn btn-ghost" onClick={() => setMode('3d')}>
              🚗 Play the game instead
            </button>
          )}
        </div>
      </header>
      <nav className="flat-nav" aria-label="Sections">
        {rest.map((s) => (
          <a key={s.id} href={`#${s.id}`} style={{ ['--accent' as string]: s.color }}>
            {s.landmark}
          </a>
        ))}
      </nav>
      <main>
        {rest.map((s) => (
          <section key={s.id} id={s.id} className="flat-section" style={{ ['--accent' as string]: s.color }} aria-labelledby={`flat-${s.id}`}>
            <p className="panel-tag">{s.landmark}</p>
            <h2 id={`flat-${s.id}`} className="pixel">
              {s.title}
            </h2>
            <SectionContent section={s} />
          </section>
        ))}
      </main>
      <footer className="flat-footer">Built with React · no backend, no tracking.</footer>
    </div>
  )
}
