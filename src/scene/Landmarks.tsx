import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CuboidCollider, CylinderCollider, RigidBody } from '@react-three/rapier'
import * as THREE from 'three'
import { profile, sections, type LandmarkKind, type Section } from '../data/portfolio'
import { placementById } from './layout'
import { useLabelTexture } from '../lib/labelTexture'
import { useGame } from '../store/game'

type V3 = [number, number, number]

function Box({ args, position, color, emissive, emissiveIntensity = 0, transparent, opacity, rotation }: {
  args: V3
  position: V3
  color: string
  emissive?: string
  emissiveIntensity?: number
  transparent?: boolean
  opacity?: number
  rotation?: V3
}) {
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow>
      <boxGeometry args={args} />
      <meshStandardMaterial
        color={color}
        flatShading
        emissive={emissive ?? '#000000'}
        emissiveIntensity={emissiveIntensity}
        transparent={transparent}
        opacity={opacity}
      />
    </mesh>
  )
}

function Cyl({ args, position, color, rotation }: { args: [number, number, number, number?]; position: V3; color: string; rotation?: V3 }) {
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow>
      <cylinderGeometry args={args} />
      <meshStandardMaterial color={color} flatShading />
    </mesh>
  )
}

/** Small sign at the front of each landmark with its name. */
function NamePlate({ section, y = 2.2, z = 5 }: { section: Section; y?: number; z?: number }) {
  const tex = useLabelTexture({
    width: 512,
    height: 128,
    lines: [section.landmark],
    bg: '#fffaf0',
    border: section.color,
    font: '700 46px Inter, system-ui, sans-serif',
  })
  return (
    <group position={[0, 0, z]}>
      <Cyl args={[0.12, 0.12, y, 6]} position={[-2.1, y / 2, 0]} color="#8a7f9e" />
      <Cyl args={[0.12, 0.12, y, 6]} position={[2.1, y / 2, 0]} color="#8a7f9e" />
      <mesh position={[0, y, 0.05]}>
        <planeGeometry args={[4.6, 1.15]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  )
}

/** Billboard gantry over the start road, facing the spawn point. */
export function StartGantry() {
  const night = useGame((s) => s.night)
  const tex = useLabelTexture({
    width: 1024,
    height: 320,
    lines: [profile.name, profile.headline],
    bg: '#2b2540',
    fg: '#ffe9c7',
    border: '#ffb86b',
    font: '700 86px Inter, system-ui, sans-serif',
  })
  return (
    <group position={[0, 0, -13]}>
      <RigidBody type="fixed" colliders={false}>
        <CylinderCollider args={[3.5, 0.3]} position={[-5, 3.5, 0]} />
        <CylinderCollider args={[3.5, 0.3]} position={[5, 3.5, 0]} />
      </RigidBody>
      <Cyl args={[0.25, 0.25, 7, 8]} position={[-5, 3.5, 0]} color="#8a7f9e" />
      <Cyl args={[0.25, 0.25, 7, 8]} position={[5, 3.5, 0]} color="#8a7f9e" />
      <Box args={[10.6, 0.3, 0.3]} position={[0, 7, -0.1]} color="#8a7f9e" />
      <mesh position={[0, 5.6, 0.05]}>
        <planeGeometry args={[9, 2.8]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      {night && <pointLight position={[0, 4, 3]} intensity={14} distance={10} color="#ffcf99" />}
    </group>
  )
}

function Garage({ night }: { night: boolean }) {
  return (
    <group>
      <Box args={[6, 3.4, 5]} position={[0, 1.7, -0.6]} color="#ffe2c2" />
      <Box args={[6.6, 0.5, 5.6]} position={[0, 3.6, -0.6]} color="#ff9e6b" />
      {/* door opening */}
      <Box args={[3.6, 2.6, 0.1]} position={[0, 1.3, 1.92]} color="#5a4d6e" />
      {[-1.2, 0, 1.2].map((x) => (
        <Box key={x} args={[0.1, 2.6, 0.12]} position={[x, 1.3, 1.95]} color="#7d6c94" />
      ))}
      {/* roof sign */}
      <Box args={[4.2, 1, 0.2]} position={[0, 4.4, 1.4]} color="#ffb86b" emissive="#ffb86b" emissiveIntensity={night ? 0.8 : 0.1} />
    </group>
  )
}

function LabTower({ night }: { night: boolean }) {
  const flask = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (flask.current) flask.current.rotation.y += dt * 0.6
  })
  return (
    <group>
      <Box args={[7, 1, 7]} position={[0, 0.5, 0]} color="#d9d3f5" />
      <Box args={[6, 12, 6]} position={[0, 7, 0]} color="#9fd8ff" transparent opacity={0.78} emissive="#a9c8ff" emissiveIntensity={night ? 0.6 : 0.05} />
      {[2.5, 5, 7.5, 10, 12.5].map((y) => (
        <Box key={y} args={[6.15, 0.15, 6.15]} position={[0, y, 0]} color="#7c6cf2" />
      ))}
      <Box args={[2, 2.4, 0.2]} position={[0, 1.6, 3.05]} color="#5b4fc4" />
      {/* flask on the roof */}
      <group ref={flask} position={[0, 13, 0]}>
        <mesh position={[0, 1.2, 0]} castShadow>
          <coneGeometry args={[1.5, 2.4, 8]} />
          <meshStandardMaterial color="#b8f2d9" flatShading transparent opacity={0.85} />
        </mesh>
        <Cyl args={[0.45, 0.45, 1.4, 8]} position={[0, 2.9, 0]} color="#e9f7ff" />
        <mesh position={[0, 0.65, 0]}>
          <coneGeometry args={[1.15, 1.1, 8]} />
          <meshStandardMaterial color="#5cc98a" emissive="#5cc98a" emissiveIntensity={night ? 1 : 0.25} flatShading />
        </mesh>
      </group>
    </group>
  )
}

function Observatory() {
  const antenna = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (antenna.current) antenna.current.rotation.y += dt * 1.4
  })
  return (
    <group>
      <Cyl args={[4.2, 4.6, 3.5, 12]} position={[0, 1.75, 0]} color="#e6f4f1" />
      <mesh position={[0, 3.5, 0]} castShadow>
        <sphereGeometry args={[4.1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#8fd3dc" flatShading />
      </mesh>
      <Box args={[1.2, 3.6, 0.3]} position={[0, 5.2, 2.6]} rotation={[-0.6, 0, 0]} color="#2f6f7d" />
      <group ref={antenna} position={[0, 7.4, 0]}>
        <Cyl args={[0.12, 0.12, 2.2, 6]} position={[0, 0.6, 0]} color="#5d6b7a" />
        <mesh position={[0, 1.9, 0]} rotation={[0.9, 0, 0]} castShadow>
          <coneGeometry args={[1.2, 0.6, 12, 1, true]} />
          <meshStandardMaterial color="#f2f2f2" flatShading side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 2.2, 0.3]}>
          <sphereGeometry args={[0.18, 8, 6]} />
          <meshStandardMaterial color="#ff6b6b" emissive="#ff6b6b" emissiveIntensity={1} />
        </mesh>
      </group>
      <Box args={[1.8, 2.2, 0.2]} position={[0, 1.1, 4.4]} color="#2f6f7d" />
    </group>
  )
}

function Market() {
  const stalls: { x: number; color: string }[] = [
    { x: -4.5, color: '#f2728c' },
    { x: 0, color: '#ffd166' },
    { x: 4.5, color: '#6fa8ff' },
  ]
  return (
    <group>
      {stalls.map((s) => (
        <group key={s.x} position={[s.x, 0, 0]}>
          <Box args={[3.8, 3, 3.5]} position={[0, 1.5, -0.5]} color="#fff1e6" />
          {/* striped awning */}
          {[-1.4, -0.47, 0.47, 1.4].map((ax, i) => (
            <Box key={ax} args={[0.94, 0.15, 1.6]} position={[ax, 3, 1.8]} rotation={[0.35, 0, 0]} color={i % 2 ? '#ffffff' : s.color} />
          ))}
          <Box args={[3.6, 0.9, 0.8]} position={[0, 0.45, 1.6]} color="#c59a6d" />
        </group>
      ))}
      {/* parcel boxes */}
      {[
        [-6.8, 0.5, 2.6, 1],
        [-6.2, 1.4, 2.4, 0.8],
        [6.8, 0.45, 2.8, 0.9],
        [7.3, 0.4, 1.6, 0.8],
        [6.5, 1.25, 2.4, 0.7],
      ].map(([x, y, z, s], i) => (
        <Box key={i} args={[s, s, s]} position={[x, y, z]} rotation={[0, i * 0.5, 0]} color="#d9a066" />
      ))}
    </group>
  )
}

function Workshop() {
  return (
    <group>
      <Box args={[8, 4, 5.5]} position={[0, 2, 0]} color="#d8f3e0" />
      {/* saw-tooth roof */}
      {[-2.7, 0, 2.7].map((x) => (
        <Box key={x} args={[2.7, 0.3, 5.8]} position={[x, 4.5, 0]} rotation={[0, 0, 0.35]} color="#5cc98a" />
      ))}
      <Box args={[3.4, 2.8, 0.15]} position={[0, 1.4, 2.8]} color="#3b8f5e" />
      {/* gear */}
      <mesh position={[3, 2.6, 2.85]}>
        <cylinderGeometry args={[0.9, 0.9, 0.2, 8]} />
        <meshStandardMaterial color="#ffd166" flatShading />
      </mesh>
      <Cyl args={[0.4, 0.5, 2, 6]} position={[-3.5, 5.2, -1.5]} color="#a29bb8" />
    </group>
  )
}

function TrophyPark() {
  const cup = (x: number, h: number, color: string) => (
    <group position={[x, 0, 0]}>
      <Box args={[2.2, h, 2.2]} position={[0, h / 2, 0]} color="#f6f1ff" />
      <Cyl args={[0.2, 0.35, 0.8, 8]} position={[0, h + 0.4, 0]} color={color} />
      <mesh position={[0, h + 1.3, 0]} castShadow>
        <cylinderGeometry args={[0.8, 0.35, 1.1, 10]} />
        <meshStandardMaterial color={color} flatShading metalness={0.4} roughness={0.35} />
      </mesh>
    </group>
  )
  return (
    <group>
      {cup(0, 2.4, '#f2c94c')}
      {cup(-2.4, 1.6, '#c9d1dc')}
      {cup(2.4, 1.1, '#d9925b')}
      {/* hedge ring */}
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2
        if (Math.abs(Math.sin(a)) < 0.3 && Math.cos(a) > 0) return null
        return (
          <mesh key={i} position={[Math.sin(a) * 5, 0.6, Math.cos(a) * 4]} castShadow>
            <sphereGeometry args={[0.9, 7, 5]} />
            <meshStandardMaterial color="#7fcf7f" flatShading />
          </mesh>
        )
      })}
    </group>
  )
}

function Campus() {
  return (
    <group>
      <Box args={[10, 4.2, 5]} position={[0, 2.1, 0]} color="#e3ecff" />
      {/* columns */}
      {[-3.5, -1.75, 0, 1.75, 3.5].map((x) => (
        <Cyl key={x} args={[0.3, 0.3, 4, 8]} position={[x, 2, 2.9]} color="#ffffff" />
      ))}
      {/* pediment */}
      <mesh position={[0, 4.9, 1.2]} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, 1]} castShadow>
        <coneGeometry args={[7.4, 1.6, 4]} />
        <meshStandardMaterial color="#6fa8ff" flatShading />
      </mesh>
      {/* clock tower */}
      <Box args={[2, 3, 2]} position={[0, 7.1, -0.5]} color="#e3ecff" />
      <mesh position={[0, 7.4, 0.52]}>
        <circleGeometry args={[0.7, 16]} />
        <meshStandardMaterial color="#fffaf0" />
      </mesh>
      <mesh position={[0, 9.3, -0.5]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[1.6, 1.6, 4]} />
        <meshStandardMaterial color="#4f7fd6" flatShading />
      </mesh>
    </group>
  )
}

function PostOffice() {
  return (
    <group>
      <Box args={[7, 3.6, 5]} position={[0, 1.8, 0]} color="#fff0e6" />
      <mesh position={[0, 4.2, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[5.2, 1.8, 4]} />
        <meshStandardMaterial color="#ff8f5a" flatShading />
      </mesh>
      <Box args={[1.8, 2.4, 0.15]} position={[0, 1.2, 2.55]} color="#b85c38" />
      {/* envelope sign */}
      <Box args={[2.4, 1.5, 0.12]} position={[0, 3.1, 2.6]} color="#ffffff" />
      <Box args={[1.7, 0.12, 0.05]} position={[-0.42, 3.35, 2.68]} rotation={[0, 0, -0.55]} color="#ff8f5a" />
      <Box args={[1.7, 0.12, 0.05]} position={[0.42, 3.35, 2.68]} rotation={[0, 0, 0.55]} color="#ff8f5a" />
      {/* mailbox */}
      <group position={[3.6, 0, 4]}>
        <Cyl args={[0.12, 0.12, 1.2, 6]} position={[0, 0.6, 0]} color="#6b5f7f" />
        <Box args={[0.9, 0.8, 1.3]} position={[0, 1.55, 0]} color="#3f7be0" />
        <Box args={[0.08, 0.5, 0.25]} position={[0.5, 1.9, -0.3]} color="#ff4d4d" />
      </group>
    </group>
  )
}

/** Physics footprint (half extents) for each landmark. */
const footprint: Record<LandmarkKind, [number, number, number]> = {
  garage: [3.1, 2, 2.6],
  labTower: [3.5, 7, 3.5],
  observatory: [4.4, 3, 4.4],
  market: [7.5, 2, 2.4],
  workshop: [4, 2.5, 2.9],
  trophyPark: [3.6, 2, 1.4],
  campus: [5, 3, 3.2],
  postOffice: [3.6, 2, 2.6],
}

function LandmarkModel({ kind, night }: { kind: LandmarkKind; night: boolean }) {
  switch (kind) {
    case 'garage':
      return <Garage night={night} />
    case 'labTower':
      return <LabTower night={night} />
    case 'observatory':
      return <Observatory />
    case 'market':
      return <Market />
    case 'workshop':
      return <Workshop />
    case 'trophyPark':
      return <TrophyPark />
    case 'campus':
      return <Campus />
    case 'postOffice':
      return <PostOffice />
  }
}

export function Landmarks() {
  const night = useGame((s) => s.night)
  return (
    <>
      {sections.map((s) => {
        const p = placementById[s.id]
        const fp = footprint[s.kind]
        return (
          <group key={s.id} position={[p.building[0], 0, p.building[1]]} rotation={[0, p.facing, 0]}>
            <RigidBody type="fixed" colliders={false}>
              {s.kind === 'observatory' ? (
                <CylinderCollider args={[fp[1], fp[0]]} position={[0, fp[1], 0]} />
              ) : (
                <CuboidCollider args={fp} position={[0, fp[1], s.kind === 'garage' ? -0.6 : 0]} />
              )}
            </RigidBody>
            <LandmarkModel kind={s.kind} night={night} />
            {s.id !== 'hero' && <NamePlate section={s} z={s.kind === 'market' ? 5.2 : 5.6} />}
          </group>
        )
      })}
    </>
  )
}
