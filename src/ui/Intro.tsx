import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { profile } from '../data/portfolio'
import { useGame } from '../store/game'
import { isTouchDevice } from '../lib/env'

const IGNORED = new Set(['Tab', 'Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Escape'])

/** Start screen: name, controls hint and "press any key". */
export function Intro() {
  const start = useGame((s) => s.start)
  const setMode = useGame((s) => s.setMode)
  const touch = isTouchDevice()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (IGNORED.has(e.key)) return
      // let a focused button (e.g. "Skip the game") handle Enter/Space itself
      if ((e.target as HTMLElement)?.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) return
      start()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [start])

  return (
    <motion.div
      className="intro"
      role="dialog"
      aria-modal="true"
      aria-labelledby="intro-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.35 } }}
    >
      <div className="intro-card">
        <p className="intro-kicker pixel">SAMEER'S DRIVE</p>
        <h1 id="intro-title" className="intro-name">
          {profile.name}
        </h1>
        <p className="intro-headline">{profile.headline}</p>

        <div className="controls-card" aria-label="Controls">
          {touch ? (
            <ul>
              <li><span className="key">🕹</span> Joystick to drive</li>
              <li><span className="key">■</span> Brake button</li>
            </ul>
          ) : (
            <ul>
              <li><span className="key">W A S D</span> or <span className="key">← ↑ → ↓</span> drive</li>
              <li><span className="key">Space</span> brake</li>
              <li><span className="key">R</span> reset car · <span className="key">N</span> day / night</li>
              <li><span className="key">Esc</span> close a panel</li>
            </ul>
          )}
          <p className="controls-goal">Drive into the glowing rings to discover all 8 sections.</p>
        </div>

        <button className="btn btn-primary btn-big pixel blink" onClick={start} autoFocus>
          {touch ? 'Tap to start your engine' : 'Press any key to start your engine'}
        </button>
        <button className="btn btn-ghost" onClick={() => setMode('2d')}>
          Skip the game → simple view
        </button>
      </div>
    </motion.div>
  )
}
