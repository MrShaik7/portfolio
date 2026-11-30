import { Suspense, useEffect, useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Instance, Instances, PerformanceMonitor } from '@react-three/drei'
import { CuboidCollider, CylinderCollider, Physics, RigidBody } from '@react-three/rapier'
import * as THREE from 'three'
import { sections } from '../data/portfolio'
import { input, useGame } from '../store/game'
import { Car } from './Car'
import { Landmarks, StartGantry } from './Landmarks'
import { Zones } from './Zones'
import {
  BOUNDARY_RADIUS,
  ISLAND_RADIUS,
  RING_INNER,
  RING_OUTER,
  ROAD_WIDTH,
  SPOKE_START,
  placementById,
  placements,
  polar,
} from './layout'
import { useLabelTexture } from '../lib/labelTexture'

const ROAD = '#6b6680'
const ROAD_LINE = '#f4efe1'

function Ground({ night }: { night: boolean }) {
  return (
    <>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[ISLAND_RADIUS + 20, 0.5, ISLAND_RADIUS + 20]} position={[0, -0.5, 0]} friction={0.3} />
      </RigidBody>
      {/* grass island */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[ISLAND_RADIUS, 64]} />
        <meshStandardMaterial color={night ? '#4f7d5a' : '#9bd88f'} flatShading />
      </mesh>
      {/* island cliff */}
      <mesh position={[0, -1.5, 0]}>
        <cylinderGeometry args={[ISLAND_RADIUS, ISLAND_RADIUS - 4, 3, 64, 1, true]} />
        <meshStandardMaterial color="#c9a27a" flatShading />
      </mesh>
      {/* water */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.2, 0]}>
        <circleGeometry args={[400, 32]} />
        <meshStandardMaterial color={night ? '#22335c' : '#8fd3f4'} />
      </mesh>
    </>
  )
}

function Roads() {
  return (
    <group position={[0, 0.02, 0]}>
      {/* ring road */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <ringGeometry args={[RING_INNER, RING_OUTER, 96]} />
        <meshStandardMaterial color={ROAD} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[(RING_INNER + RING_OUTER) / 2 - 0.08, (RING_INNER + RING_OUTER) / 2 + 0.08, 96]} />
        <meshBasicMaterial color={ROAD_LINE} />
      </mesh>
      {/* central roundabout */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <circleGeometry args={[SPOKE_START + 1, 48]} />
        <meshStandardMaterial color={ROAD} />
      </mesh>
      {/* spokes from the centre to each landmark plaza */}
      {placements
        .filter((p) => p.id !== 'hero')
        .map((p) => {
          const start = SPOKE_START
          const end = 36
          const len = end - start
          const [x, z] = polar(p.angle, start + len / 2)
          return (
            <group key={p.id} position={[x, 0, z]} rotation={[0, -p.angle, 0]}>
              <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[ROAD_WIDTH, len]} />
                <meshStandardMaterial color={ROAD} />
              </mesh>
              {Array.from({ length: 6 }, (_, i) => (
                <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -len / 2 + 2 + i * (len / 6)]}>
                  <planeGeometry args={[0.16, 1.6]} />
                  <meshBasicMaterial color={ROAD_LINE} />
                </mesh>
              ))}
            </group>
          )
        })}
      {/* driveway to the garage */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 10]} receiveShadow>
        <planeGeometry args={[ROAD_WIDTH - 1, 10]} />
        <meshStandardMaterial color={ROAD} />
      </mesh>
      {/* plazas */}
      {placements
        .filter((p) => p.id !== 'hero')
        .map((p) => (
          <mesh key={p.id} rotation={[-Math.PI / 2, 0, 0]} position={[p.zone[0], 0.02, p.zone[1]]} receiveShadow>
            <circleGeometry args={[6.5, 32]} />
            <meshStandardMaterial color="#e8dcc8" />
          </mesh>
        ))}
    </group>
  )
}

/** Painted arrows on each spoke, pointing outward to the landmark. */
function RoadArrows() {
  const shape = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(0, 1.2)
    s.lineTo(0.9, 0)
    s.lineTo(0.35, 0)
    s.lineTo(0.35, -1.2)
    s.lineTo(-0.35, -1.2)
    s.lineTo(-0.35, 0)
    s.lineTo(-0.9, 0)
    s.closePath()
    return s
  }, [])
  return (
    <>
      {placements
        .filter((p) => p.id !== 'hero')
        .flatMap((p) =>
          [13, 19].map((r) => {
            const [x, z] = polar(p.angle, r)
            return (
              <mesh key={`${p.id}-${r}`} position={[x, 0.07, z]} rotation={[-Math.PI / 2, 0, -p.angle]}>
                <shapeGeometry args={[shape]} />
                <meshBasicMaterial color="#ffffff" transparent opacity={0.85} />
              </mesh>
            )
          }),
        )}
    </>
  )
}

/** Direction signs around the central roundabout. */
function SignPost({ id }: { id: (typeof sections)[number]['id'] }) {
  const s = sections.find((x) => x.id === id)!
  const p = placementById[id]
  const tex = useLabelTexture({
    width: 512,
    height: 128,
    lines: [`${s.landmark} →`],
    bg: s.color,
    fg: '#1f1a2e',
    font: '700 44px Inter, system-ui, sans-serif',
  })
  const side = 3.6
  const [cx, cz] = polar(p.angle, SPOKE_START + 2.5)
  const x = cx + Math.cos(p.angle) * side
  const z = cz + Math.sin(p.angle) * side
  return (
    <group position={[x, 0, z]} rotation={[0, -p.angle + Math.PI / 2, 0]}>
      <mesh position={[0, 1, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 2, 6]} />
        <meshStandardMaterial color="#8a7f9e" flatShading />
      </mesh>
      <mesh position={[0, 2.1, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[2.8, 0.7]} />
        <meshBasicMaterial map={tex} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

function Trees() {
  const trees = useMemo(() => {
    // deterministic pseudo-random so the layout is stable between reloads
    let seed = 7
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    const out: { x: number; z: number; s: number }[] = []
    const roadsAngles = placements.filter((p) => p.id !== 'hero').map((p) => p.angle)
    let guard = 0
    while (out.length < 70 && guard++ < 3000) {
      const r = 10 + rnd() * (BOUNDARY_RADIUS - 12)
      const a = rnd() * Math.PI * 2
      const [x, z] = polar(a, r)
      if (r > RING_INNER - 2 && r < RING_OUTER + 2) continue
      if (Math.abs(x) < 6 && z > 0 && z < 22) continue // garage driveway
      if (Math.abs(x) < 7 && z < -9 && z > -17) continue // start gantry
      const nearSpoke = roadsAngles.some((ra) => {
        const d = Math.abs(Math.atan2(Math.sin(a - ra), Math.cos(a - ra)))
        return Math.sin(d) * r < ROAD_WIDTH && Math.cos(d) > 0
      })
      if (nearSpoke) continue
      const nearBuilding = placements.some((p) => Math.hypot(x - p.building[0], z - p.building[1]) < 11)
      if (nearBuilding) continue
      if (out.some((t) => Math.hypot(t.x - x, t.z - z) < 3)) continue
      out.push({ x, z, s: 0.8 + rnd() * 0.7 })
    }
    return out
  }, [])

  return (
    <>
      <RigidBody type="fixed" colliders={false}>
        {trees.map((t, i) => (
          <CylinderCollider key={i} args={[1, 0.35 * t.s]} position={[t.x, 1, t.z]} />
        ))}
      </RigidBody>
      <Instances limit={trees.length} castShadow>
        <cylinderGeometry args={[0.25, 0.35, 1.6, 6]} />
        <meshStandardMaterial color="#a67c52" flatShading />
        {trees.map((t, i) => (
          <Instance key={i} position={[t.x, 0.8 * t.s, t.z]} scale={t.s} />
        ))}
      </Instances>
      <Instances limit={trees.length} castShadow>
        <coneGeometry args={[1.4, 2.8, 7]} />
        <meshStandardMaterial color="#5fb36b" flatShading />
        {trees.map((t, i) => (
          <Instance key={i} position={[t.x, 2.7 * t.s, t.z]} scale={t.s} />
        ))}
      </Instances>
    </>
  )
}

function StreetLights({ night }: { night: boolean }) {
  const outer = placements.filter((p) => p.id !== 'hero')
  const step = (Math.PI * 2) / outer.length
  const lamps = outer.map((p) => polar(p.angle + step / 2, RING_OUTER + 1.2))
  return (
    <>
      <RigidBody type="fixed" colliders={false}>
        {lamps.map(([x, z], i) => (
          <CylinderCollider key={i} args={[2, 0.15]} position={[x, 2, z]} />
        ))}
      </RigidBody>
      {lamps.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 2, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.14, 4, 6]} />
            <meshStandardMaterial color="#4b4560" flatShading />
          </mesh>
          <mesh position={[0, 4.15, 0]}>
            <sphereGeometry args={[0.35, 10, 8]} />
            <meshStandardMaterial
              color="#fff4c8"
              emissive="#ffd77a"
              emissiveIntensity={night ? 2.5 : 0}
              toneMapped={!night}
            />
          </mesh>
          <pointLight position={[0, 3.8, 0]} intensity={night ? 22 : 0} distance={14} decay={1.5} color="#ffd9a0" />
        </group>
      ))}
    </>
  )
}

/** Low fence around the island edge (with matching colliders). */
function Fence() {
  const n = 56
  const posts = Array.from({ length: n }, (_, i) => polar((i / n) * Math.PI * 2, BOUNDARY_RADIUS + 1))
  const segLen = (2 * Math.PI * (BOUNDARY_RADIUS + 1)) / n
  return (
    <>
      <RigidBody type="fixed" colliders={false}>
        {posts.map(([x, z], i) => (
          <CuboidCollider
            key={i}
            args={[segLen / 2 + 0.3, 1, 0.3]}
            position={[x, 1, z]}
            rotation={[0, -((i / n) * Math.PI * 2), 0]}
          />
        ))}
      </RigidBody>
      <Instances limit={n}>
        <boxGeometry args={[0.25, 1, 0.25]} />
        <meshStandardMaterial color="#f5e6d3" flatShading />
        {posts.map(([x, z], i) => (
          <Instance key={i} position={[x, 0.5, z]} />
        ))}
      </Instances>
      <mesh position={[0, 0.75, 0]}>
        <torusGeometry args={[BOUNDARY_RADIUS + 1, 0.08, 4, 96]} />
        <meshStandardMaterial color="#f5e6d3" />
      </mesh>
    </>
  )
}

function Lighting({ night }: { night: boolean }) {
  return (
    <>
      <color attach="background" args={[night ? '#141a33' : '#cdeefe']} />
      <fog attach="fog" args={[night ? '#141a33' : '#cdeefe', 60, 140]} />
      <hemisphereLight args={[night ? '#5a6aa8' : '#ffffff', night ? '#1a2238' : '#9bd88f', night ? 0.6 : 0.9]} />
      <directionalLight
        position={night ? [-30, 40, -20] : [30, 50, 20]}
        intensity={night ? 0.35 : 1.6}
        color={night ? '#9fb4ff' : '#fff4e0'}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-60}
        shadow-camera-right={60}
        shadow-camera-top={60}
        shadow-camera-bottom={-60}
        shadow-camera-far={150}
        shadow-bias={-0.0005}
      />
    </>
  )
}

/** Keyboard → shared input object. */
function useKeyboard() {
  const requestReset = useGame((s) => s.requestReset)
  const toggleNight = useGame((s) => s.toggleNight)
  useEffect(() => {
    const map: Record<string, keyof typeof input> = {
      KeyW: 'forward',
      ArrowUp: 'forward',
      KeyS: 'back',
      ArrowDown: 'back',
      KeyA: 'left',
      ArrowLeft: 'left',
      KeyD: 'right',
      ArrowRight: 'right',
      Space: 'brake',
    }
    const isTyping = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      return !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')
    }
    const down = (e: KeyboardEvent) => {
      if (isTyping(e)) return
      const k = map[e.code]
      if (k) {
        ;(input as Record<string, boolean | number>)[k] = true
        // keep arrows/space from scrolling or "clicking" a focused button
        e.preventDefault()
      }
      if (e.code === 'KeyR') requestReset()
      if (e.code === 'KeyN') toggleNight()
    }
    const up = (e: KeyboardEvent) => {
      const k = map[e.code]
      if (k) (input as Record<string, boolean | number>)[k] = false
    }
    const blur = () => {
      input.forward = input.back = input.left = input.right = input.brake = false
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
    }
  }, [requestReset, toggleNight])
}

export default function World() {
  const night = useGame((s) => s.night)
  const [dpr, setDpr] = useState(1.5)
  useKeyboard()

  return (
    <Canvas
      shadows
      dpr={dpr}
      camera={{ fov: 55, near: 0.5, far: 400, position: [0, 6, 10] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      aria-label="3D island you can drive around"
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(1.5)} />
      <Lighting night={night} />
      <Suspense fallback={null}>
        {/* fixed 60 Hz step: stays stable after long frames (e.g. switching tabs) */}
        <Physics gravity={[0, -20, 0]} timeStep={1 / 60}>
          <Ground night={night} />
          <Roads />
          <RoadArrows />
          {placements
            .filter((p) => p.id !== 'hero')
            .map((p) => (
              <SignPost key={p.id} id={p.id} />
            ))}
          <Trees />
          <StreetLights night={night} />
          <Fence />
          <StartGantry />
          <Landmarks />
          <Zones />
          <Car />
        </Physics>
      </Suspense>
    </Canvas>
  )
}
