import type { Section } from '../data/portfolio'

/** The body of a section — shared by the in-game panel and the 2D view. */
export function SectionContent({ section }: { section: Section }) {
  return (
    <>
      {(section.subtitle || section.period) && (
        <p className="section-meta">
          {section.subtitle}
          {section.subtitle && section.period && <span aria-hidden> · </span>}
          {section.period && <span className="period">{section.period}</span>}
        </p>
      )}
      {section.bullets && (
        <ul className="bullets">
          {section.bullets.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      )}
      {section.skills && (
        <div className="skill-groups">
          {section.skills.map((g) => (
            <div key={g.label} className="skill-group">
              <h4>{g.label}</h4>
              <ul className="chips">
                {g.items.map((i) => (
                  <li key={i} className="chip">
                    {i}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
      {section.links && (
        <div className="links">
          {section.links.map((l) => (
            <a
              key={l.label}
              className={`btn ${l.download ? 'btn-primary' : ''}`}
              href={l.href}
              target={l.href.startsWith('http') ? '_blank' : undefined}
              rel={l.href.startsWith('http') ? 'noreferrer' : undefined}
              download={l.download ? 'Shaik_Sameer_Ahamad_Resume.pdf' : undefined}
            >
              {l.label}
            </a>
          ))}
        </div>
      )}
    </>
  )
}
