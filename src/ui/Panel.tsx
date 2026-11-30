import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { sections } from '../data/portfolio'
import { useGame } from '../store/game'
import { SectionContent } from './SectionContent'

/** Game-style info panel for the zone the car is currently in. */
export function Panel() {
  const activeZone = useGame((s) => s.activeZone)
  const dismissed = useGame((s) => s.dismissed)
  const dismiss = useGame((s) => s.dismiss)
  const section = activeZone && activeZone !== dismissed ? sections.find((s) => s.id === activeZone) : null

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dismiss])

  return (
    <div className="panel-slot" aria-live="polite">
      <AnimatePresence mode="wait">
        {section && (
          <motion.section
            key={section.id}
            className="panel"
            role="region"
            aria-labelledby={`panel-title-${section.id}`}
            style={{ ['--accent' as string]: section.color }}
            initial={{ x: 60, opacity: 0, scale: 0.96 }}
            animate={{ x: 0, opacity: 1, scale: 1 }}
            exit={{ x: 60, opacity: 0, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          >
            <header className="panel-head">
              <span className="panel-tag">{section.landmark}</span>
              <button className="icon-btn" onClick={dismiss} aria-label="Close panel (Esc)">
                ✕
              </button>
            </header>
            <h2 id={`panel-title-${section.id}`} className="pixel panel-title">
              {section.title}
            </h2>
            <div className="panel-body">
              <SectionContent section={section} />
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  )
}
