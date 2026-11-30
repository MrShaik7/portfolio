import { useEffect, useRef } from 'react'
import { sections } from '../data/portfolio'
import { carState, useGame } from '../store/game'
import { ISLAND_RADIUS, RING_INNER, RING_OUTER, placementById } from '../scene/layout'

const SIZE = 168

/** Canvas minimap redrawn each animation frame from the shared car state. */
export function Minimap() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = SIZE * dpr
    canvas.height = SIZE * dpr
    const ctx = canvas.getContext('2d')!
    ctx.scale(dpr, dpr)
    const scale = (SIZE / 2 - 6) / ISLAND_RADIUS
    const toMap = (x: number, z: number): [number, number] => [SIZE / 2 + x * scale, SIZE / 2 + z * scale]
    let raf = 0

    const draw = () => {
      const { visited, activeZone, night } = useGame.getState()
      ctx.clearRect(0, 0, SIZE, SIZE)
      // island
      ctx.fillStyle = night ? '#35553f' : '#9bd88f'
      ctx.beginPath()
      ctx.arc(SIZE / 2, SIZE / 2, ISLAND_RADIUS * scale, 0, Math.PI * 2)
      ctx.fill()
      // ring road
      ctx.strokeStyle = '#6b6680'
      ctx.lineWidth = (RING_OUTER - RING_INNER) * scale
      ctx.beginPath()
      ctx.arc(SIZE / 2, SIZE / 2, ((RING_INNER + RING_OUTER) / 2) * scale, 0, Math.PI * 2)
      ctx.stroke()
      // spokes
      ctx.lineWidth = 3
      for (const s of sections) {
        if (s.id === 'hero') continue
        const p = placementById[s.id]
        const [x, y] = toMap(p.zone[0], p.zone[1])
        ctx.beginPath()
        ctx.moveTo(SIZE / 2, SIZE / 2)
        ctx.lineTo(x, y)
        ctx.stroke()
      }
      // landmarks
      for (const s of sections) {
        const p = placementById[s.id]
        const [x, y] = toMap(p.zone[0], p.zone[1])
        const seen = visited.includes(s.id)
        ctx.beginPath()
        ctx.arc(x, y, activeZone === s.id ? 7 : 5.5, 0, Math.PI * 2)
        ctx.fillStyle = seen ? s.color : '#ffffff'
        ctx.fill()
        ctx.lineWidth = 2
        ctx.strokeStyle = s.color
        ctx.stroke()
        if (seen) {
          ctx.fillStyle = '#1f1a2e'
          ctx.font = 'bold 8px Inter, sans-serif'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText('✓', x, y + 0.5)
        }
        ctx.strokeStyle = '#6b6680'
      }
      // car
      const [cx, cy] = toMap(carState.x, carState.z)
      ctx.save()
      ctx.translate(cx, cy)
      // heading 0 = +z (down on the map); canvas rotation 0 = pointing up after we flip
      ctx.rotate(Math.PI - carState.heading)
      ctx.fillStyle = '#ff4d4d'
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(0, -7)
      ctx.lineTo(5, 5)
      ctx.lineTo(0, 2.5)
      ctx.lineTo(-5, 5)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      ctx.restore()
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div className="minimap" role="img" aria-label="Minimap of the island showing landmarks and your car">
      <canvas ref={ref} style={{ width: SIZE, height: SIZE }} />
    </div>
  )
}
