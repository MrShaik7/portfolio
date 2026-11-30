import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { profile, sections } from '../data/portfolio'
import { useGame } from '../store/game'
import { sound } from '../lib/sound'
import { isTouchDevice } from '../lib/env'
import { Minimap } from './Minimap'
import { Joystick } from './Joystick'
import { Confetti } from './Confetti'

function QuestTracker() {
  const visited = useGame((s) => s.visited)
  return (
    <div className="hud-card quest" aria-live="polite">
      <p className="pixel quest-title">
        Sections discovered: {visited.length}/{sections.length}
      </p>
      <ol className="quest-list">
        {sections.map((s) => {
          const seen = visited.includes(s.id)
          return (
            <li key={s.id} className={seen ? 'seen' : ''} style={{ ['--accent' as string]: s.color }}>
              <span className="dot" aria-hidden />
              <span>{seen ? s.landmark : '???'}</span>
              <span className="sr-only">{seen ? ' (discovered)' : ' (not yet discovered)'}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function Toolbar() {
  const night = useGame((s) => s.night)
  const soundOn = useGame((s) => s.sound)
  const toggleNight = useGame((s) => s.toggleNight)
  const toggleSound = useGame((s) => s.toggleSound)
  const requestReset = useGame((s) => s.requestReset)
  const setMode = useGame((s) => s.setMode)

  useEffect(() => sound.setEnabled(soundOn), [soundOn])

  return (
    <div className="toolbar" role="toolbar" aria-label="Game settings">
      <button className="icon-btn" onClick={toggleNight} aria-pressed={night} title="Day / night (N)">
        {night ? '🌙' : '☀️'}
        <span className="sr-only">Toggle day or night</span>
      </button>
      <button className="icon-btn" onClick={toggleSound} aria-pressed={soundOn} title="Sound">
        {soundOn ? '🔊' : '🔇'}
        <span className="sr-only">Toggle sound</span>
      </button>
      <button className="icon-btn" onClick={requestReset} title="Reset car (R)">
        ↺<span className="sr-only">Reset car</span>
      </button>
      <button className="btn btn-small" onClick={() => setMode('2d')} aria-label="Skip the game and open the simple view">
        <span className="long">Skip the game</span>
        <span className="short">2D</span>
      </button>
    </div>
  )
}

function SkillToast() {
  const toast = useGame((s) => s.toast)
  const clearToast = useGame((s) => s.clearToast)
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => clearToast(toast.key), 2600)
    return () => clearTimeout(id)
  }, [toast, clearToast])
  return (
    <div className="toast-slot" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.key}
            className="toast"
            initial={{ y: -20, opacity: 0, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -20, opacity: 0 }}
          >
            <p className="pixel toast-title">+ {toast.title}</p>
            <p className="toast-items">{toast.items.join(' · ')}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Celebration() {
  const all = useGame((s) => s.visited.length === sections.length)
  const celebrated = useGame((s) => s.celebrated)
  const setCelebrated = useGame((s) => s.setCelebrated)
  useEffect(() => {
    if (all && !celebrated) {
      sound.blip(true)
      setCelebrated()
    }
  }, [all, celebrated, setCelebrated])
  if (!celebrated) return null
  return (
    <>
      <Confetti />
      <motion.div className="complete-banner" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <span className="pixel">Portfolio complete!</span>
        <a className="btn btn-primary" href={`mailto:${profile.email}`}>
          Let's talk →
        </a>
      </motion.div>
    </>
  )
}

export function HUD() {
  const touch = isTouchDevice()
  return (
    <div className="hud">
      <QuestTracker />
      <Toolbar />
      <SkillToast />
      <Minimap />
      {touch ? <Joystick /> : <p className="hint">WASD / arrows to drive · Space brake · R reset</p>}
      <Celebration />
    </div>
  )
}
