import {
  COURTYARD_ELEVATIONS,
  ENCLOSURE_PLACEMENTS,
  FIRST_PERSON_CONFIG,
  QAMRAH_BUILDING,
  VOXEL_TREE_POSITIONS,
  WORLD_POSITIONS,
} from './constants'

export interface AABB2D {
  readonly minX: number
  readonly maxX: number
  readonly minZ: number
  readonly maxZ: number
}

function boxFromCenter(cx: number, cz: number, halfX: number, halfZ: number): AABB2D {
  return {
    minX: cx - halfX,
    maxX: cx + halfX,
    minZ: cz - halfZ,
    maxZ: cz + halfZ,
  }
}

function buildWorldColliders(): AABB2D[] {
  const boxes: AABB2D[] = []

  // Central HQ — 4 monumental corner piers (center open-cube atrium remains walkable!)
  const hqCornerOffsets: ReadonlyArray<readonly [number, number]> = [
    [-4.35, -4.35],
    [4.35, -4.35],
    [-4.35, 4.35],
    [4.35, 4.35],
  ]
  for (const [cx, cz] of hqCornerOffsets) {
    boxes.push(boxFromCenter(cx, cz, 0.95, 0.95))
  }

  // Arrival Gateway twin pillars
  boxes.push(boxFromCenter(-4.4, WORLD_POSITIONS.arrivalGate[2], 0.78, 0.85))
  boxes.push(boxFromCenter(4.4, WORLD_POSITIONS.arrivalGate[2], 0.78, 0.85))

  // North Vista Beacon monolith
  boxes.push(boxFromCenter(0, WORLD_POSITIONS.northBeacon[2], 2.9, 0.9))

  // All 7 Glass Display Enclosures (solid outer perimeter so player stands outside looking in)
  for (const enclosure of Object.values(ENCLOSURE_PLACEMENTS)) {
    const [cx, , cz] = enclosure.center
    const [sx, , sz] = enclosure.size
    boxes.push(boxFromCenter(cx, cz, sx / 2 + 0.16, sz / 2 + 0.16))
  }

  // Qamrah Pioneer parent-company outer building walls (walkable doorway gap on West wall)
  const q = QAMRAH_BUILDING
  const ht = q.wallThickness / 2
  // West front wall — South segment (from doorMaxZ to maxZ)
  boxes.push({
    minX: q.minX - ht,
    maxX: q.minX + ht,
    minZ: q.doorMaxZ,
    maxZ: q.maxZ,
  })
  // West front wall — North segment (from minZ to doorMinZ)
  boxes.push({
    minX: q.minX - ht,
    maxX: q.minX + ht,
    minZ: q.minZ,
    maxZ: q.doorMinZ,
  })
  // East back wall
  boxes.push({
    minX: q.maxX - ht,
    maxX: q.maxX + ht,
    minZ: q.minZ,
    maxZ: q.maxZ,
  })
  // South exterior wall
  boxes.push({
    minX: q.minX,
    maxX: q.maxX,
    minZ: q.maxZ - ht,
    maxZ: q.maxZ + ht,
  })
  // North exterior wall
  boxes.push({
    minX: q.minX,
    maxX: q.maxX,
    minZ: q.minZ - ht,
    maxZ: q.minZ + ht,
  })

  // Keep the visitor out of the whole strip behind Qamrah's building
  boxes.push({
    minX: q.maxX - ht,
    maxX: q.maxX + 20,
    minZ: q.minZ - ht,
    maxZ: q.maxZ + ht,
  })

  // Voxel tree trunks / planters
  for (const [tx, , tz] of VOXEL_TREE_POSITIONS) {
    boxes.push(boxFromCenter(tx, tz, 1.05, 1.05))
  }

  return boxes
}

export const WORLD_COLLIDERS: ReadonlyArray<AABB2D> = buildWorldColliders()

function pushCircleOutOfBox(
  pos: { x: number; z: number },
  radius: number,
  box: AABB2D,
): void {
  const closestX = Math.max(box.minX, Math.min(pos.x, box.maxX))
  const closestZ = Math.max(box.minZ, Math.min(pos.z, box.maxZ))
  const dx = pos.x - closestX
  const dz = pos.z - closestZ
  const distSq = dx * dx + dz * dz

  if (distSq >= radius * radius) return

  if (distSq > 0.000001) {
    const dist = Math.sqrt(distSq)
    const overlap = radius - dist
    pos.x += (dx / dist) * overlap
    pos.z += (dz / dist) * overlap
  } else {
    const left = Math.abs(pos.x - box.minX)
    const right = Math.abs(box.maxX - pos.x)
    const back = Math.abs(pos.z - box.minZ)
    const front = Math.abs(box.maxZ - pos.z)
    const smallest = Math.min(left, right, back, front)
    if (smallest === left) pos.x = box.minX - radius
    else if (smallest === right) pos.x = box.maxX + radius
    else if (smallest === back) pos.z = box.minZ - radius
    else pos.z = box.maxZ + radius
  }
}

export function resolvePlayerCollisions(
  x: number,
  z: number,
  radius = FIRST_PERSON_CONFIG.playerRadius,
): { x: number; z: number } {
  const boundX = FIRST_PERSON_CONFIG.worldBoundX
  const boundZ = FIRST_PERSON_CONFIG.worldBoundZ
  const pos = {
    x: Math.max(-boundX, Math.min(boundX, x)),
    z: Math.max(-boundZ, Math.min(boundZ, z)),
  }

  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < WORLD_COLLIDERS.length; i++) {
      pushCircleOutOfBox(pos, radius, WORLD_COLLIDERS[i])
    }
    pos.x = Math.max(-boundX, Math.min(boundX, pos.x))
    pos.z = Math.max(-boundZ, Math.min(boundZ, pos.z))
  }

  return pos
}

function lerpClamped(a: number, b: number, t: number): number {
  const clamped = Math.max(0, Math.min(1, t))
  return a + (b - a) * clamped
}

export function getGroundElevation(x: number, z: number): number {
  const absX = Math.abs(x)
  const absZ = Math.abs(z)

  // Central HQ stepped open-cube atrium plinth
  if (absX <= 5.1 && absZ <= 5.1) return COURTYARD_ELEVATIONS.hqPlinth
  if (absX <= 5.6 && absZ <= 5.6) return COURTYARD_ELEVATIONS.hqStep2
  if (absX <= 6.4 && absZ <= 6.4) return COURTYARD_ELEVATIONS.hqStep1

  // South Arrival terrace & ramp
  if (z >= 19.5 && absX <= 9.5) return COURTYARD_ELEVATIONS.arrivalTerrace
  if (z >= 16.5 && z < 19.5 && absX <= 4.5) {
    return lerpClamped(0, COURTYARD_ELEVATIONS.arrivalTerrace, (z - 16.5) / 3.0)
  }

  // West Services terrace & wide ramp
  if (x <= -12.6 && absZ <= 21.0) return COURTYARD_ELEVATIONS.servicesDeck
  if (x > -12.6 && x <= -9.6 && absZ <= 5.2) {
    return lerpClamped(COURTYARD_ELEVATIONS.servicesDeck, 0, (x + 12.6) / 3.0)
  }

  // East Projects / Clients terrace & wide ramp
  if (x >= 12.6 && absZ <= 24.0) return COURTYARD_ELEVATIONS.projectsDeck
  if (x >= 9.6 && x < 12.6 && absZ <= 5.2) {
    return lerpClamped(0, COURTYARD_ELEVATIONS.projectsDeck, (x - 9.6) / 3.0)
  }

  // North Vista terrace & ramp
  if (z <= -19.5 && absX <= 10.0) return COURTYARD_ELEVATIONS.northVista
  if (z > -19.5 && z <= -16.5 && absX <= 5.2) {
    return lerpClamped(COURTYARD_ELEVATIONS.northVista, 0, (z + 19.5) / 3.0)
  }

  return COURTYARD_ELEVATIONS.plaza
}
