import { useEffect, useRef } from 'react'

const COLORS = ['#ff6b6b', '#ffd166', '#5cc98a', '#6fa8ff', '#7c6cf2', '#f2728c', '#3fb6c9']

/** Lightweight canvas confetti burst (~4 seconds). */
export function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const w = (canvas.width = window.innerWidth)
    const h = (canvas.height = window.innerHeight)
    const parts = Array.from({ length: 180 }, () => ({
      x: w / 2 + (Math.random() - 0.5) * 200,
      y: h / 3,
      vx: (Math.random() - 0.5) * 14,
      vy: -Math.random() * 14 - 4,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.4,
      s: 6 + Math.random() * 6,
      c: COLORS[Math.floor(Math.random() * COLORS.length)],
    }))
    const t0 = performance.now()
    let raf = 0
    const tick = (t: number) => {
      const age = (t - t0) / 1000
      ctx.clearRect(0, 0, w, h)
      ctx.globalAlpha = Math.max(0, 1 - Math.max(0, age - 3))
      for (const p of parts) {
        p.vy += 0.35
        p.vx *= 0.99
        p.x += p.vx
        p.y += p.vy
        p.r += p.vr
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.r)
        ctx.fillStyle = p.c
        ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2)
        ctx.restore()
      }
      if (age < 4) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  return <canvas ref={ref} className="confetti" aria-hidden />
}
