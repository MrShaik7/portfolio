import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CuboidCollider, RigidBody, type RapierRigidBody } from '@react-three/rapier'
import * as THREE from 'three'
import { carState, input, useGame } from '../store/game'
import { BOUNDARY_RADIUS, SPAWN, SPAWN_HEADING } from './layout'
import { sound } from '../lib/sound'

const MAX_FORWARD = 18
const MAX_REVERSE = 7
const ACCEL = 16
const BRAKE = 34
const DRAG = 5
const TURN_RATE = 2.3

const euler = new THREE.Euler()
const quat = new THREE.Quaternion()
const camTarget = new THREE.Vector3()
const lookTarget = new THREE.Vector3()

function Wheel({ position, spinRef }: { position: [number, number, number]; spinRef: React.MutableRefObject<THREE.Group[]> }) {
  return (
    <group position={position} ref={(g) => g && !spinRef.current.includes(g) && spinRef.current.push(g)}>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.38, 0.38, 0.32, 12]} />
        <meshStandardMaterial color="#2f2b3a" flatShading />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]} position={[position[0] > 0 ? 0.17 : -0.17, 0, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.02, 8]} />
        <meshStandardMaterial color="#e9e4f5" flatShading />
      </mesh>
    </group>
  )
}

function CarModel({ wheels, night }: { wheels: React.MutableRefObject<THREE.Group[]>; night: boolean }) {
  return (
    <group position={[0, -0.25, 0]}>
      {/* body */}
      <mesh position={[0, 0.35, 0]} castShadow>
        <boxGeometry args={[1.6, 0.55, 2.8]} />
        <meshStandardMaterial color="#ff6b6b" flatShading />
      </mesh>
      {/* cabin */}
      <mesh position={[0, 0.85, -0.2]} castShadow>
        <boxGeometry args={[1.3, 0.5, 1.4]} />
        <meshStandardMaterial color="#ffd6d6" flatShading />
      </mesh>
      {/* windows */}
      <mesh position={[0, 0.88, 0.51]}>
        <boxGeometry args={[1.15, 0.36, 0.02]} />
        <meshStandardMaterial color="#6fb7ff" flatShading />
      </mesh>
      {/* roof light */}
      <mesh position={[0, 1.15, -0.2]}>
        <boxGeometry args={[0.4, 0.1, 0.3]} />
        <meshStandardMaterial color="#ffe08a" emissive="#ffcc44" emissiveIntensity={night ? 1.5 : 0.2} />
      </mesh>
      {/* headlights */}
      {[-0.55, 0.55].map((x) => (
        <mesh key={x} position={[x, 0.4, 1.41]}>
          <boxGeometry args={[0.3, 0.18, 0.04]} />
          <meshStandardMaterial color="#fff8d6" emissive="#fff1a8" emissiveIntensity={night ? 3 : 0.3} />
        </mesh>
      ))}
      {/* tail lights */}
      {[-0.6, 0.6].map((x) => (
        <mesh key={x} position={[x, 0.4, -1.41]}>
          <boxGeometry args={[0.25, 0.15, 0.04]} />
          <meshStandardMaterial color="#ff3355" emissive="#ff2244" emissiveIntensity={night ? 2 : 0.4} />
        </mesh>
      ))}
      <Wheel position={[-0.82, 0.1, 0.9]} spinRef={wheels} />
      <Wheel position={[0.82, 0.1, 0.9]} spinRef={wheels} />
      <Wheel position={[-0.82, 0.1, -0.9]} spinRef={wheels} />
      <Wheel position={[0.82, 0.1, -0.9]} spinRef={wheels} />
      {night && (
        <pointLight position={[0, 0.8, 3]} distance={14} intensity={18} decay={1.6} color="#fff3c4" />
      )}
    </group>
  )
}

export function Car() {
  const body = useRef<RapierRigidBody>(null)
  const wheels = useRef<THREE.Group[]>([])
  const speed = useRef(0)
  const started = useGame((s) => s.started)
  const night = useGame((s) => s.night)
  const resetNonce = useGame((s) => s.resetNonce)
  const { camera } = useThree()

  const reset = () => {
    const b = body.current
    if (!b) return
    b.setTranslation({ x: SPAWN[0], y: SPAWN[1], z: SPAWN[2] }, true)
    b.setRotation(quat.setFromEuler(euler.set(0, SPAWN_HEADING, 0)), true)
    b.setLinvel({ x: 0, y: 0, z: 0 }, true)
    b.setAngvel({ x: 0, y: 0, z: 0 }, true)
    speed.current = 0
  }

  useEffect(() => {
    if (resetNonce > 0) reset()
  }, [resetNonce])

  useEffect(() => {
    camera.position.set(0, 6, 10)
    camera.lookAt(0, 1, 0)
    useGame.getState().setReady()
  }, [camera])

  useFrame((_, rawDt) => {
    const b = body.current
    if (!b) return
    const dt = Math.min(rawDt, 1 / 20)

    const rot = b.rotation()
    euler.setFromQuaternion(quat.set(rot.x, rot.y, rot.z, rot.w), 'YXZ')
    const heading = euler.y
    const fx = Math.sin(heading)
    const fz = Math.cos(heading)

    // ── input
    const throttle = started
      ? (input.forward ? 1 : 0) - (input.back ? 1 : 0) + -input.joyY
      : 0
    const steer = started ? (input.left ? 1 : 0) - (input.right ? 1 : 0) - input.joyX : 0
    const braking = started && (input.brake || input.joyBrake)
    const t = THREE.MathUtils.clamp(throttle, -1, 1)

    // ── longitudinal speed
    let v = speed.current
    if (braking) {
      v -= Math.sign(v) * Math.min(Math.abs(v), BRAKE * dt)
    } else if (t !== 0) {
      // pressing against the current direction brakes first
      const rate = Math.sign(t) !== Math.sign(v) && Math.abs(v) > 0.5 ? BRAKE : ACCEL
      v += t * rate * dt
    } else {
      v -= Math.sign(v) * Math.min(Math.abs(v), DRAG * dt)
    }
    v = THREE.MathUtils.clamp(v, -MAX_REVERSE, MAX_FORWARD)

    // collisions: if the body is moving slower than we asked, accept reality
    const lv = b.linvel()
    const actual = lv.x * fx + lv.z * fz
    if (Math.abs(actual) + 1 < Math.abs(speed.current) && Math.sign(actual) === Math.sign(speed.current)) {
      v = actual
    } else if (Math.abs(speed.current) > 2 && Math.sign(actual) !== Math.sign(speed.current) && Math.abs(actual) > 0.5) {
      v = actual
    }
    speed.current = v

    // soft island boundary (backup to the fence colliders)
    const p = b.translation()
    const dist = Math.hypot(p.x, p.z)
    let pushX = 0
    let pushZ = 0
    if (dist > BOUNDARY_RADIUS) {
      pushX = (-p.x / dist) * (dist - BOUNDARY_RADIUS) * 8
      pushZ = (-p.z / dist) * (dist - BOUNDARY_RADIUS) * 8
    }

    b.setLinvel({ x: fx * v + pushX, y: Math.min(lv.y, 2), z: fz * v + pushZ }, true)
    // arcade grip: a little steering even when pushing against a wall
    const grip = Math.max(THREE.MathUtils.clamp(Math.abs(v) / 4, 0, 1), t !== 0 ? 0.45 : 0)
    const dir = Math.abs(v) > 0.3 ? Math.sign(v) : t < 0 ? -1 : 1
    b.setAngvel({ x: 0, y: THREE.MathUtils.clamp(steer, -1, 1) * TURN_RATE * grip * dir, z: 0 }, true)

    if (p.y < -5) reset()

    // ── shared state for minimap / zones / sound
    carState.x = p.x
    carState.z = p.z
    carState.heading = heading
    carState.speed = v
    sound.engine(v)

    // ── wheels
    for (const w of wheels.current) w.rotation.x += (v * dt) / 0.38

    // ── chase camera
    camTarget.set(p.x - fx * 10, p.y + 6.5, p.z - fz * 10)
    camera.position.lerp(camTarget, 1 - Math.exp(-dt * 3.5))
    lookTarget.set(p.x + fx * 2, p.y + 1, p.z + fz * 2)
    camera.lookAt(lookTarget)
  })

  return (
    <RigidBody
      ref={body}
      colliders={false}
      position={SPAWN}
      rotation={[0, SPAWN_HEADING, 0]}
      enabledRotations={[false, true, false]}
      linearDamping={0.5}
      angularDamping={4}
      ccd
      name="car"
    >
      <CuboidCollider args={[0.8, 0.45, 1.4]} friction={0.2} />
      <CarModel wheels={wheels} night={night} />
    </RigidBody>
  )
}
