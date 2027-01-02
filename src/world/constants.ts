/*
 * Single source of truth for Mukaab X official brand colors,
 * voxel world coordinates, glass enclosure bounds, and player physics.
 */

export const BRAND_HEX = {
  navy: '#012652',
  blue: '#1F4E8C',
  white: '#FFFFFF',
  fog: '#EEF3F8',
  green: '#0E7635',
  lightGreen: '#22AA55',
  mint: '#E7F3EB',
} as const

export const COURTYARD_ELEVATIONS = {
  outerGround: -0.6,
  lowerApron: -0.24,
  plaza: 0,
  arrivalTerrace: 0.25,
  servicesDeck: 0.35,
  projectsDeck: 0.35,
  northVista: 0.5,
  hqStep1: 0.35,
  hqStep2: 0.6,
  hqPlinth: 0.85,
} as const

export interface EnclosurePlacement {
  readonly id: ServiceId | ProjectId
  readonly center: readonly [number, number, number]
  readonly size: readonly [number, number, number] // [widthX, heightY, depthZ]
  readonly facing: 'east' | 'west' | 'south' | 'north'
}

/**
 * Single source of truth for the orange-themed Qamrah Pioneer parent-company building.
 * Houses BOTH Red Power (South room) and Basma Tech (North room) as separate
 * glass-enclosed rooms connected via an interior orange atrium lobby.
 */
export const QAMRAH_BUILDING = {
  minX: 14.0,
  maxX: 28.6,
  minZ: -5.4,
  maxZ: 18.2,
  floorY: COURTYARD_ELEVATIONS.projectsDeck,
  wallHeight: 6.6,
  wallThickness: 0.45,
  doorMinZ: 4.3,
  doorMaxZ: 8.7,
  doorHeight: 3.9,
  brandHex: '#E77924',
} as const

export const ENCLOSURE_PLACEMENTS: Record<ServiceId | ProjectId, EnclosurePlacement> = {
  // === WEST WING: 4 Services Glass Enclosures ===
  consulting: {
    id: 'consulting',
    center: [-20.5, COURTYARD_ELEVATIONS.servicesDeck, 13.5],
    size: [9.0, 5.2, 7.6],
    facing: 'east',
  },
  accounting: {
    id: 'accounting',
    center: [-21.5, COURTYARD_ELEVATIONS.servicesDeck, 4.5],
    size: [8.6, 5.2, 7.2],
    facing: 'east',
  },
  erp: {
    id: 'erp',
    center: [-21.5, COURTYARD_ELEVATIONS.servicesDeck, -4.5],
    size: [9.4, 5.4, 7.8],
    facing: 'east',
  },
  platforms: {
    id: 'platforms',
    center: [-20.5, COURTYARD_ELEVATIONS.servicesDeck, -13.5],
    size: [9.0, 5.2, 7.6],
    facing: 'east',
  },

  // === EAST WING: Red Power & Basma Tech INSIDE Qamrah Pioneer Building ===
  redPower: {
    id: 'redPower',
    center: [23.2, COURTYARD_ELEVATIONS.projectsDeck, 11.8],
    size: [8.0, 4.8, 8.8],
    facing: 'west',
  },
  basmaTech: {
    id: 'basmaTech',
    center: [23.2, COURTYARD_ELEVATIONS.projectsDeck, 0.6],
    size: [8.0, 4.8, 8.4],
    facing: 'west',
  },
  // === EAST WING (North, OUTSIDE Qamrah): Multaqa Tech & Dev Center ===
  techDevCenter: {
    id: 'techDevCenter',
    center: [21.0, COURTYARD_ELEVATIONS.projectsDeck, -10.8],
    size: [9.6, 5.0, 6.8],
    facing: 'west',
  },
  // === EAST WING (Far North, Clients Area): Success Partners Exhibition ===
  successPartners: {
    id: 'successPartners',
    center: [21.0, COURTYARD_ELEVATIONS.projectsDeck, -19.2],
    size: [9.6, 5.0, 6.4],
    facing: 'west',
  },
}

export const WORLD_POSITIONS = {
  hq: [0, 0, 0] as const,
  arrivalGate: [0, COURTYARD_ELEVATIONS.arrivalTerrace, 20.5] as const,
  northBeacon: [0, COURTYARD_ELEVATIONS.northVista, -24] as const,
} as const

export const VOXEL_TREE_POSITIONS: ReadonlyArray<readonly [number, number, number]> = [
  [-9.5, COURTYARD_ELEVATIONS.plaza, 15.5],
  [9.5, COURTYARD_ELEVATIONS.plaza, 15.5],
  [-9.5, COURTYARD_ELEVATIONS.plaza, -15.5],
  [9.5, COURTYARD_ELEVATIONS.plaza, -15.5],
  [-11.0, COURTYARD_ELEVATIONS.plaza, 8.2],
  [-11.0, COURTYARD_ELEVATIONS.plaza, -8.2],
  [11.0, COURTYARD_ELEVATIONS.plaza, -8.2],
  [-27.5, COURTYARD_ELEVATIONS.servicesDeck, 19.5],
  [-27.5, COURTYARD_ELEVATIONS.servicesDeck, -19.5],
  [26.8, COURTYARD_ELEVATIONS.plaza, 26.2],
  [26.8, COURTYARD_ELEVATIONS.plaza, -26.2],
]

export type ServiceId = 'consulting' | 'accounting' | 'erp' | 'platforms'
export type ProjectId = 'basmaTech' | 'redPower' | 'techDevCenter' | 'successPartners'
export type InteractiveZoneId = 'hq' | 'contact' | ServiceId | ProjectId

export interface InteractiveZoneDef {
  readonly id: InteractiveZoneId
  readonly center: readonly [number, number, number]
  readonly promptAnchor: readonly [number, number, number]
  readonly ringRadius: number
  readonly interactDistance: number
  readonly beaconY: number
}

function makeEnclosureZone(
  placement: EnclosurePlacement,
  ringRadius: number,
  interactDistance: number,
): InteractiveZoneDef {
  const [cx, cy, cz] = placement.center
  const [sx] = placement.size
  const offset = placement.facing === 'east' ? sx / 2 + 2.1 : -(sx / 2 + 2.1)
  return {
    id: placement.id,
    center: [cx, cy, cz],
    promptAnchor: [cx + offset, cy, cz],
    ringRadius,
    interactDistance,
    beaconY: cy + 0.04,
  }
}

export const INTERACTIVE_ZONES: ReadonlyArray<InteractiveZoneDef> = [
  {
    id: 'hq',
    center: [0, COURTYARD_ELEVATIONS.hqPlinth, 0],
    promptAnchor: [0, COURTYARD_ELEVATIONS.hqPlinth, 5.2],
    ringRadius: 4.2,
    interactDistance: 8.6,
    beaconY: COURTYARD_ELEVATIONS.hqPlinth + 0.03,
  },
  makeEnclosureZone(ENCLOSURE_PLACEMENTS.consulting, 2.2, 5.6),
  makeEnclosureZone(ENCLOSURE_PLACEMENTS.accounting, 2.2, 5.6),
  makeEnclosureZone(ENCLOSURE_PLACEMENTS.erp, 2.2, 5.6),
  makeEnclosureZone(ENCLOSURE_PLACEMENTS.platforms, 2.2, 5.6),
  {
    id: 'redPower',
    center: ENCLOSURE_PLACEMENTS.redPower.center,
    promptAnchor: [16.9, COURTYARD_ELEVATIONS.projectsDeck, 11.4],
    ringRadius: 1.75,
    interactDistance: 5.2,
    beaconY: COURTYARD_ELEVATIONS.projectsDeck + 0.05,
  },
  {
    id: 'basmaTech',
    center: ENCLOSURE_PLACEMENTS.basmaTech.center,
    promptAnchor: [16.9, COURTYARD_ELEVATIONS.projectsDeck, 1.0],
    ringRadius: 1.75,
    interactDistance: 5.2,
    beaconY: COURTYARD_ELEVATIONS.projectsDeck + 0.05,
  },
  makeEnclosureZone(ENCLOSURE_PLACEMENTS.techDevCenter, 2.2, 5.8),
  makeEnclosureZone(ENCLOSURE_PLACEMENTS.successPartners, 2.2, 5.8),
  {
    id: 'contact',
    center: [0, COURTYARD_ELEVATIONS.northVista, -22.2],
    promptAnchor: [0, COURTYARD_ELEVATIONS.northVista, -20.2],
    ringRadius: 2.8,
    interactDistance: 6.2,
    beaconY: COURTYARD_ELEVATIONS.northVista + 0.05,
  },
]

export const FIRST_PERSON_CONFIG = {
  spawn: [0, COURTYARD_ELEVATIONS.arrivalTerrace, 26.8] as readonly [number, number, number],
  initialYaw: 0,
  initialPitch: 0.1,
  eyeHeight: 1.72,
  playerRadius: 0.56,
  walkSpeed: 7.0,
  sprintSpeed: 11.2,
  jumpVelocity: 6.8,
  gravity: 19.5,
  accel: 14,
  decel: 12,
  mouseSensitivity: 0.0021,
  baseFov: 60,
  sprintFov: 67,
  fovLerpSpeed: 7.5,
  bobFreqWalk: 9.2,
  bobFreqSprint: 13.0,
  bobAmpWalk: 0.045,
  bobAmpSprint: 0.075,
  groundLerpSpeed: 15,
  worldBoundX: 30.2,
  worldBoundZ: 28.5,
} as const
