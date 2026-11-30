import { lazy, Suspense, useEffect, useMemo } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useGame } from './store/game'
import { hasWebGL, prefersReducedMotion } from './lib/env'
import { Intro } from './ui/Intro'
import { HUD } from './ui/HUD'
import { Panel } from './ui/Panel'
import { Fallback2D } from './ui/Fallback2D'

// The 3D bundle is only downloaded when the game view is used.
const World = lazy(() => import('./scene/World'))

function Loading() {
  return (
    <div className="loading" role="status">
      <span className="pixel">Warming up the engine…</span>
    </div>
  )
}

export default function App() {
  const mode = useGame((s) => s.mode)
  const started = useGame((s) => s.started)
  const setMode = useGame((s) => s.setMode)
  const ready = useGame((s) => s.ready)
  const webgl = useMemo(hasWebGL, [])

  useEffect(() => {
    if (!webgl || prefersReducedMotion()) setMode('2d')
  }, [webgl, setMode])

  useEffect(() => {
    document.body.classList.toggle('mode-2d', mode === '2d')
  }, [mode])

  if (mode === '2d' || !webgl) return <Fallback2D canPlay={webgl} />

  return (
    <div className="game">
      <Suspense fallback={<Loading />}>
        <World />
      </Suspense>
      {started && !ready && <Loading />}
      {started && <HUD />}
      {started && <Panel />}
      <AnimatePresence>{!started && <Intro />}</AnimatePresence>
    </div>
  )
}
