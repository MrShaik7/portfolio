import { create } from 'zustand'
import type { SectionId } from '../data/portfolio'

export type Mode = '3d' | '2d'

export interface Toast {
  key: number
  title: string
  items: string[]
}

interface GameState {
  mode: Mode
  started: boolean
  activeZone: SectionId | null
  /** Zone the user closed with Esc; stays hidden until they leave it. */
  dismissed: SectionId | null
  visited: SectionId[]
  collectedSkills: number[]
  celebrated: boolean
  night: boolean
  sound: boolean
  toast: Toast | null
  resetNonce: number
  /** True once the physics world and car have mounted. */
  ready: boolean

  setReady: () => void
  setMode: (m: Mode) => void
  start: () => void
  setActiveZone: (z: SectionId | null) => void
  dismiss: () => void
  collectSkill: (i: number, title: string, items: string[]) => void
  clearToast: (key: number) => void
  setCelebrated: () => void
  toggleNight: () => void
  toggleSound: () => void
  requestReset: () => void
}

export const useGame = create<GameState>((set, get) => ({
  mode: '3d',
  started: false,
  activeZone: null,
  dismissed: null,
  visited: [],
  collectedSkills: [],
  celebrated: false,
  night: false,
  sound: false,
  toast: null,
  resetNonce: 0,
  ready: false,

  setReady: () => set({ ready: true }),
  setMode: (mode) => set({ mode }),
  start: () => set({ started: true }),
  setActiveZone: (z) => {
    const { activeZone, visited } = get()
    if (z === activeZone) return
    set({
      activeZone: z,
      dismissed: null,
      visited: z && !visited.includes(z) ? [...visited, z] : visited,
    })
  },
  dismiss: () => set((s) => ({ dismissed: s.activeZone })),
  collectSkill: (i, title, items) =>
    set((s) => ({
      collectedSkills: s.collectedSkills.includes(i) ? s.collectedSkills : [...s.collectedSkills, i],
      toast: { key: Date.now(), title, items },
    })),
  clearToast: (key) => set((s) => (s.toast?.key === key ? { toast: null } : {})),
  setCelebrated: () => set({ celebrated: true }),
  toggleNight: () => set((s) => ({ night: !s.night })),
  toggleSound: () => set((s) => ({ sound: !s.sound })),
  requestReset: () => set((s) => ({ resetNonce: s.resetNonce + 1 })),
}))

/**
 * Fast-changing values live outside React so the minimap and physics
 * can read/write them every frame without re-rendering anything.
 */
export const carState = { x: 0, z: 0, heading: Math.PI, speed: 0 }

// Handy for debugging in the browser console during development.
if (import.meta.env.DEV) (window as unknown as { __car: typeof carState }).__car = carState

/** Merged input from keyboard and the on-screen joystick. */
export const input = {
  forward: false,
  back: false,
  left: false,
  right: false,
  brake: false,
  joyX: 0,
  joyY: 0,
  joyBrake: false,
}
