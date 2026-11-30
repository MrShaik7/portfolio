import { sections, skillGroups, type SectionId } from '../data/portfolio'

/** World layout: where each landmark, zone, road and skill cube sits. */

export const ISLAND_RADIUS = 54
export const BOUNDARY_RADIUS = 50
export const RING_INNER = 22
export const RING_OUTER = 27
export const ROAD_WIDTH = 5
export const SPOKE_START = 8
export const ZONE_RADIUS = 31
export const BUILDING_RADIUS = 40
export const ZONE_ENTER = 5.5
export const ZONE_EXIT = 7.5

export interface Placement {
  id: SectionId
  /** Angle from north (-z), clockwise when seen from above. */
  angle: number
  zone: [number, number]
  building: [number, number]
  /** Y rotation that makes the building face the island centre. */
  facing: number
}

/** Angle 0 = north (-z). Position = (sin a · r, -cos a · r). */
export const polar = (angle: number, r: number): [number, number] => [
  Math.sin(angle) * r,
  -Math.cos(angle) * r,
]

const outer = sections.filter((s) => s.id !== 'hero')
const STEP = (Math.PI * 2) / outer.length

export const placements: Placement[] = [
  { id: 'hero', angle: Math.PI, zone: [0, 0], building: [0, 17], facing: Math.PI },
  ...outer.map((s, i) => {
    const angle = i * STEP
    return {
      id: s.id,
      angle,
      zone: polar(angle, ZONE_RADIUS),
      building: polar(angle, BUILDING_RADIUS),
      // Model front faces +z; rotate so it looks back toward the centre.
      facing: -angle,
    }
  }),
]

export const placementById = Object.fromEntries(placements.map((p) => [p.id, p])) as Record<
  SectionId,
  Placement
>

export const SPAWN: [number, number, number] = [0, 0.8, 0]
/** Heading (radians, 0 = +z). π makes the car face north toward Sanofi. */
export const SPAWN_HEADING = Math.PI

/** Skill cubes sit along the spoke road leading to the Skills Workshop. */
export const skillCubes = skillGroups.map((g, i) => {
  const a = placementById.skills.angle
  const r = SPOKE_START + 3 + i * 2.2
  const lateral = i % 2 === 0 ? 1 : -1
  const [x, z] = polar(a, r)
  // offset sideways, perpendicular to the spoke
  const px = Math.cos(a) * lateral
  const pz = Math.sin(a) * lateral
  return { index: i, label: g.label, items: g.items, position: [x + px, 1.4, z + pz] as [number, number, number] }
})
