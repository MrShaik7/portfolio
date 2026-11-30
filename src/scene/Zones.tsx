import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { sections, type SectionId } from '../data/portfolio'
import { carState, useGame } from '../store/game'
import { placementById, placements, skillCubes, ZONE_ENTER, ZONE_EXIT } from './layout'
import { sound } from '../lib/sound'

const colorById = Object.fromEntries(sections.map((s) => [s.id, s.color])) as Record<SectionId, string>

function ZoneRing({ id }: { id: SectionId }) {
  const p = placementById[id]
  const ring = useRef<THREE.Mesh>(null)
  const mat = useRef<THREE.MeshBasicMaterial>(null)
  const active = useGame((s) => s.activeZone === id)
  const visited = useGame((s) => s.visited.includes(id))

  useFrame(({ clock }) => {
    if (!ring.current || !mat.current) return
    const t = clock.getElapsedTime()
    const pulse = active ? 1 + Math.sin(t * 6) * 0.04 : 1 + Math.sin(t * 2) * 0.02
    ring.current.scale.setScalar(pulse)
    mat.current.opacity = active ? 0.95 : visited ? 0.45 : 0.7
  })

  return (
    <group position={[p.zone[0], 0.1, p.zone[1]]}>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[ZONE_ENTER - 0.6, ZONE_ENTER, 48]} />
        <meshBasicMaterial ref={mat} color={colorById[id]} transparent toneMapped={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <circleGeometry args={[ZONE_ENTER - 0.6, 48]} />
        <meshBasicMaterial color={colorById[id]} transparent opacity={active ? 0.28 : 0.1} toneMapped={false} />
      </mesh>
      {active && (
        <mesh position={[0, 2.5, 0]}>
          <cylinderGeometry args={[ZONE_ENTER, ZONE_ENTER, 5, 32, 1, true]} />
          <meshBasicMaterial color={colorById[id]} transparent opacity={0.12} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
        </mesh>
      )}
    </group>
  )
}

/** Watches the car each frame and sets which zone it is in. */
function ZoneTracker() {
  const setActiveZone = useGame((s) => s.setActiveZone)
  const started = useGame((s) => s.started)
  useFrame(() => {
    if (!started) return
    const { activeZone } = useGame.getState()
    if (activeZone) {
      const p = placementById[activeZone]
      if (Math.hypot(carState.x - p.zone[0], carState.z - p.zone[1]) < ZONE_EXIT) return
    }
    let next: SectionId | null = null
    for (const p of placements) {
      if (Math.hypot(carState.x - p.zone[0], carState.z - p.zone[1]) < ZONE_ENTER) {
        next = p.id
        break
      }
    }
    if (next !== activeZone) {
      if (next) sound.blip()
      setActiveZone(next)
    }
  })
  return null
}

function SkillCube({ index, label, items, position }: (typeof skillCubes)[number]) {
  const mesh = useRef<THREE.Mesh>(null)
  const collected = useGame((s) => s.collectedSkills.includes(index))
  const collect = useGame((s) => s.collectSkill)
  const inside = useRef(false)
  const color = useMemo(() => new THREE.Color().setHSL(0.08 + index * 0.13, 0.75, 0.62), [index])

  useFrame(({ clock }, dt) => {
    const m = mesh.current
    if (!m) return
    const t = clock.getElapsedTime()
    m.position.y = position[1] + Math.sin(t * 2 + index) * 0.35
    m.rotation.y += dt * (collected ? 3 : 1.2)
    m.rotation.x += dt * 0.6
    const d = Math.hypot(carState.x - position[0], carState.z - position[2])
    if (d < 1.9 && !inside.current) {
      inside.current = true
      sound.blip(true)
      collect(index, label, items)
    } else if (d > 3) {
      inside.current = false
    }
  })

  return (
    <mesh ref={mesh} position={position} castShadow>
      <boxGeometry args={[1.1, 1.1, 1.1]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={collected ? 0.25 : 0.7}
        flatShading
        transparent
        opacity={collected ? 0.55 : 1}
      />
    </mesh>
  )
}

/** Floating chevron above the car that points at the nearest undiscovered landmark. */
function GuideArrow() {
  const group = useRef<THREE.Group>(null)
  const started = useGame((s) => s.started)
  const visited = useGame((s) => s.visited)
  const remaining = placements.filter((p) => !visited.includes(p.id))

  useFrame(({ clock }) => {
    const g = group.current
    if (!g) return
    let best: (typeof placements)[number] | null = null
    let bestD = Infinity
    for (const p of remaining) {
      const d = Math.hypot(p.zone[0] - carState.x, p.zone[1] - carState.z)
      if (d < bestD) {
        bestD = d
        best = p
      }
    }
    g.visible = started && !!best && bestD > ZONE_EXIT
    if (!best) return
    g.position.set(carState.x, 3.2 + Math.sin(clock.getElapsedTime() * 3) * 0.15, carState.z)
    g.rotation.y = Math.atan2(best.zone[0] - carState.x, best.zone[1] - carState.z)
  })

  const shape = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(0, 1)
    s.lineTo(0.7, -0.3)
    s.lineTo(0, 0.05)
    s.lineTo(-0.7, -0.3)
    s.closePath()
    return s
  }, [])

  return (
    <group ref={group}>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.6]}>
        <shapeGeometry args={[shape]} />
        <meshBasicMaterial color="#ffd166" side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
    </group>
  )
}

export function Zones() {
  return (
    <>
      {placements.map((p) => (
        <ZoneRing key={p.id} id={p.id} />
      ))}
      {skillCubes.map((c) => (
        <SkillCube key={c.index} {...c} />
      ))}
      <ZoneTracker />
      <GuideArrow />
    </>
  )
}
