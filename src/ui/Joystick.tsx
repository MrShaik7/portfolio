import { useRef, useState } from 'react'
import { input } from '../store/game'

const RADIUS = 48

/** On-screen joystick + brake button for touch devices. */
export function Joystick() {
  const base = useRef<HTMLDivElement>(null)
  const [knob, setKnob] = useState({ x: 0, y: 0 })
  const pointer = useRef<number | null>(null)

  const update = (clientX: number, clientY: number) => {
    const r = base.current!.getBoundingClientRect()
    let dx = clientX - (r.left + r.width / 2)
    let dy = clientY - (r.top + r.height / 2)
    const len = Math.hypot(dx, dy)
    if (len > RADIUS) {
      dx = (dx / len) * RADIUS
      dy = (dy / len) * RADIUS
    }
    setKnob({ x: dx, y: dy })
    input.joyX = dx / RADIUS
    input.joyY = dy / RADIUS
  }

  const release = () => {
    pointer.current = null
    setKnob({ x: 0, y: 0 })
    input.joyX = 0
    input.joyY = 0
  }

  return (
    <>
      <div
        ref={base}
        className="joystick"
        aria-label="Driving joystick"
        onPointerDown={(e) => {
          pointer.current = e.pointerId
          try {
            e.currentTarget.setPointerCapture(e.pointerId)
          } catch {
            /* capture can fail for synthetic or already-released pointers */
          }
          update(e.clientX, e.clientY)
        }}
        onPointerMove={(e) => pointer.current === e.pointerId && update(e.clientX, e.clientY)}
        onPointerUp={release}
        onPointerCancel={release}
      >
        <div className="joystick-knob" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
      </div>
      <button
        className="brake-btn pixel"
        aria-label="Brake"
        onPointerDown={() => (input.joyBrake = true)}
        onPointerUp={() => (input.joyBrake = false)}
        onPointerLeave={() => (input.joyBrake = false)}
        onPointerCancel={() => (input.joyBrake = false)}
      >
        BRAKE
      </button>
    </>
  )
}
