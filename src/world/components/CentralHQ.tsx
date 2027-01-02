import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import {
  Quaternion,
  Vector3,
  type Group,
  type Mesh,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Direction } from '../../i18n/types'
import { COURTYARD_ELEVATIONS, WORLD_POSITIONS } from '../constants'
import type { BrandMaterialSet } from '../utils/materials'
import { BrandLogoPlaque3D } from './BrandLogoPlaque3D'
import { BrandSignPlaque } from './BrandSignPlaque'

interface CentralHQProps {
  readonly materials: BrandMaterialSet
  readonly eyebrow: string
  readonly title: string
  readonly direction: Direction
}

type SliceAxis = 'x' | 'y' | 'z'

interface CubieConfig {
  readonly id: number
  readonly initGx: number
  readonly initGy: number
  readonly initGz: number
  readonly materialKey:
    | 'navyMatte'
    | 'navyStructural'
    | 'blueFacade'
    | 'whiteCeramic'
    | 'fogStone'
    | 'greenAccent'
    | 'lightGreenEmissive'
    | 'mintDeck'
}

interface CubieRuntime {
  gx: number
  gy: number
  gz: number
  baseQ: Quaternion
}

// 50% Navy/Blue (13) · 30% White/Fog (8) · 20% Green/Mint (6)
function buildCubieConfigs(): CubieConfig[] {
  const paletteCycle: CubieConfig['materialKey'][] = [
    // Layer y = -1 (bottom, 9 cubies)
    'navyMatte', 'blueFacade', 'navyStructural',
    'whiteCeramic', 'navyMatte', 'fogStone',
    'greenAccent', 'blueFacade', 'whiteCeramic',
    // Layer y = 0 (middle, 9 cubies)
    'blueFacade', 'whiteCeramic', 'navyMatte',
    'fogStone', 'lightGreenEmissive', 'whiteCeramic',
    'navyStructural', 'mintDeck', 'blueFacade',
    // Layer y = +1 (top, 9 cubies)
    'whiteCeramic', 'navyMatte', 'greenAccent',
    'navyStructural', 'greenAccent', 'blueFacade',
    'navyMatte', 'fogStone', 'lightGreenEmissive',
  ]

  const list: CubieConfig[] = []
  let idx = 0
  for (let gy = -1; gy <= 1; gy++) {
    for (let gz = -1; gz <= 1; gz++) {
      for (let gx = -1; gx <= 1; gx++) {
        list.push({
          id: idx,
          initGx: gx,
          initGy: gy,
          initGz: gz,
          materialKey: paletteCycle[idx],
        })
        idx++
      }
    }
  }
  return list
}

const SLICE_SEQUENCE: ReadonlyArray<{
  readonly axis: SliceAxis
  readonly layer: -1 | 0 | 1
  readonly dir: 1 | -1
}> = [
  { axis: 'y', layer: 1, dir: 1 },
  { axis: 'x', layer: 1, dir: -1 },
  { axis: 'z', layer: 1, dir: 1 },
  { axis: 'y', layer: -1, dir: -1 },
  { axis: 'x', layer: -1, dir: 1 },
  { axis: 'z', layer: 0, dir: -1 },
]

const AXIS_VECTORS: Record<SliceAxis, Vector3> = {
  x: new Vector3(1, 0, 0),
  y: new Vector3(0, 1, 0),
  z: new Vector3(0, 0, 1),
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3)
}

function rotateGridCoord(
  gx: number,
  gy: number,
  gz: number,
  axis: SliceAxis,
  dir: 1 | -1,
): { gx: number; gy: number; gz: number } {
  // Exact 90° right-handed integer coordinate rotation
  if (axis === 'y') {
    return dir === 1
      ? { gx: gz, gy, gz: -gx }
      : { gx: -gz, gy, gz: gx }
  }
  if (axis === 'x') {
    return dir === 1
      ? { gx, gy: -gz, gz: gy }
      : { gx, gy: gz, gz: -gy }
  }
  return dir === 1
    ? { gx: -gy, gy: gx, gz }
    : { gx: gy, gy: -gx, gz }
}

const ASSEMBLED_STEP = 0.78
const EXPAND_OFFSET = 0.44

type AnimPhase =
  | 'initial-assemble'
  | 'slice-turn'
  | 'hold-assembled'
  | 'expand'
  | 'hold-expanded'
  | 'reassemble'

const PHASE_DURATION: Record<AnimPhase, number> = {
  'initial-assemble': 2.6,
  'slice-turn': 1.45,
  'hold-assembled': 1.15,
  expand: 1.9,
  'hold-expanded': 1.35,
  reassemble: 2.0,
}

function RestructuringRubiksCube({
  materials,
}: {
  readonly materials: BrandMaterialSet
}) {
  const clusterRef = useRef<Group>(null)
  const cubieRefs = useRef<Array<Mesh | null>>([])
  const configs = useMemo(() => buildCubieConfigs(), [])
  const cubieGeometry = useMemo(() => new RoundedBoxGeometry(0.7, 0.7, 0.7, 2, 0.055), [])

  useEffect(() => {
    return () => {
      cubieGeometry.dispose()
    }
  }, [cubieGeometry])

  const runtimeRef = useRef<CubieRuntime[]>(
    configs.map((c) => ({
      gx: c.initGx,
      gy: c.initGy,
      gz: c.initGz,
      baseQ: new Quaternion(),
    })),
  )

  const animRef = useRef<{
    phase: AnimPhase
    timer: number
    sliceIndex: number
    reducedMotion: boolean
    checkedMotion: boolean
  }>({
    phase: 'initial-assemble',
    timer: 0,
    sliceIndex: 0,
    reducedMotion: false,
    checkedMotion: false,
  })

  // Reusable scratch objects (zero per-frame allocations)
  const tempVecRef = useRef(new Vector3())
  const tempQuatRef = useRef(new Quaternion())

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05)
    const t = state.clock.elapsedTime
    const anim = animRef.current

    if (!anim.checkedMotion) {
      anim.checkedMotion = true
      anim.reducedMotion =
        typeof window !== 'undefined' &&
        Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
    }

    // Gentle sculptural float & rotation of the whole 3×3×3 HQ sculpture
    if (clusterRef.current) {
      clusterRef.current.rotation.y += dt * (anim.reducedMotion ? 0.08 : 0.22)
      clusterRef.current.rotation.x = anim.reducedMotion
        ? 0.22
        : 0.2 + Math.sin(t * 0.42) * 0.12
      clusterRef.current.position.y =
        4.95 + (anim.reducedMotion ? 0 : Math.sin(t * 0.85) * 0.22)
    }

    // Advance state machine
    let expansion = 0
    let activeSlice: { axis: SliceAxis; layer: -1 | 0 | 1; angle: number } | null = null

    if (!anim.reducedMotion) {
      anim.timer += dt
      const dur = PHASE_DURATION[anim.phase]
      const rawProgress = Math.min(1, anim.timer / dur)

      if (anim.phase === 'initial-assemble') {
        expansion = 1 - easeOutCubic(rawProgress)
        if (rawProgress >= 1) {
          anim.phase = 'hold-assembled'
          anim.timer = 0
        }
      } else if (anim.phase === 'hold-assembled') {
        expansion = 0
        if (rawProgress >= 1) {
          anim.phase = 'slice-turn'
          anim.timer = 0
        }
      } else if (anim.phase === 'slice-turn') {
        const move = SLICE_SEQUENCE[anim.sliceIndex % SLICE_SEQUENCE.length]
        activeSlice = {
          axis: move.axis,
          layer: move.layer,
          angle: easeInOutCubic(rawProgress) * (Math.PI / 2) * move.dir,
        }
        if (rawProgress >= 1) {
          // Bake logical grid coordinates and base orientation cleanly
          const stepQ = new Quaternion().setFromAxisAngle(
            AXIS_VECTORS[move.axis],
            (Math.PI / 2) * move.dir,
          )
          const runtimes = runtimeRef.current
          for (let i = 0; i < runtimes.length; i++) {
            const rt = runtimes[i]
            const inSlice =
              (move.axis === 'x' && rt.gx === move.layer) ||
              (move.axis === 'y' && rt.gy === move.layer) ||
              (move.axis === 'z' && rt.gz === move.layer)
            if (!inSlice) continue
            const next = rotateGridCoord(rt.gx, rt.gy, rt.gz, move.axis, move.dir)
            rt.gx = next.gx
            rt.gy = next.gy
            rt.gz = next.gz
            rt.baseQ.premultiply(stepQ)
          }
          anim.sliceIndex += 1
          anim.phase = 'expand'
          anim.timer = 0
          activeSlice = null
        }
      } else if (anim.phase === 'expand') {
        expansion = easeInOutCubic(rawProgress) * 0.85
        if (rawProgress >= 1) {
          anim.phase = 'hold-expanded'
          anim.timer = 0
        }
      } else if (anim.phase === 'hold-expanded') {
        expansion = 0.85
        if (rawProgress >= 1) {
          anim.phase = 'reassemble'
          anim.timer = 0
        }
      } else if (anim.phase === 'reassemble') {
        expansion = (1 - easeInOutCubic(rawProgress)) * 0.85
        if (rawProgress >= 1) {
          anim.phase = 'hold-assembled'
          anim.timer = 0
        }
      }
    }

    // Apply transform to each of the 27 sub-cubes
    const step = ASSEMBLED_STEP + expansion * EXPAND_OFFSET
    const runtimes = runtimeRef.current
    const v = tempVecRef.current
    const qSlice = tempQuatRef.current

    if (activeSlice) {
      qSlice.setFromAxisAngle(AXIS_VECTORS[activeSlice.axis], activeSlice.angle)
    }

    for (let i = 0; i < runtimes.length; i++) {
      const mesh = cubieRefs.current[i]
      if (!mesh) continue
      const rt = runtimes[i]

      v.set(rt.gx * step, rt.gy * step, rt.gz * step)

      const inSlice =
        activeSlice !== null &&
        ((activeSlice.axis === 'x' && rt.gx === activeSlice.layer) ||
          (activeSlice.axis === 'y' && rt.gy === activeSlice.layer) ||
          (activeSlice.axis === 'z' && rt.gz === activeSlice.layer))

      if (inSlice) {
        v.applyQuaternion(qSlice)
        mesh.quaternion.copy(rt.baseQ).premultiply(qSlice)
      } else {
        mesh.quaternion.copy(rt.baseQ)
      }

      mesh.position.copy(v)
    }
  })

  return (
    <group ref={clusterRef} name="hq-rubiks-core" position={[0, 4.95, 0]}>
      {configs.map((cfg, i) => (
        <mesh
          key={cfg.id}
          ref={(el) => {
            cubieRefs.current[i] = el
          }}
          geometry={cubieGeometry}
          material={materials[cfg.materialKey]}
          position={[
            cfg.initGx * (ASSEMBLED_STEP + EXPAND_OFFSET),
            cfg.initGy * (ASSEMBLED_STEP + EXPAND_OFFSET),
            cfg.initGz * (ASSEMBLED_STEP + EXPAND_OFFSET),
          ]}
          castShadow
          receiveShadow
        />
      ))}
    </group>
  )
}

export function CentralHQ({
  materials,
  eyebrow,
  title,
  direction,
}: CentralHQProps) {
  const orbitRingRef = useRef<Group>(null)

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    if (orbitRingRef.current) {
      orbitRingRef.current.rotation.y += delta * 0.16
    }
  })

  const cornerOffsets: Array<[number, number]> = [
    [-4.35, -4.35],
    [4.35, -4.35],
    [-4.35, 4.35],
    [4.35, 4.35],
  ]

  return (
    <group name="central-mukaab-hq" position={[...WORLD_POSITIONS.hq]}>
      {/* Stepped architectural foundation (walkable between piers) */}
      <mesh
        position={[0, 0.22, 0]}
        material={materials.navyMatte}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[12.8, 0.44, 12.8]} />
      </mesh>
      <mesh
        position={[0, 0.52, 0]}
        material={materials.whiteCeramic}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[11.2, 0.24, 11.2]} />
      </mesh>
      <mesh position={[0, 0.68, 0]} material={materials.lightGreenStrip}>
        <boxGeometry args={[10.45, 0.08, 10.45]} />
      </mesh>
      <mesh
        position={[0, COURTYARD_ELEVATIONS.hqPlinth - 0.07, 0]}
        material={materials.navyStructural}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[10.2, 0.26, 10.2]} />
      </mesh>

      {/* Four monumental corner L-piers forming Mukaab X's open-cube silhouette */}
      {cornerOffsets.map(([cx, cz], idx) => {
        const sx = Math.sign(cx)
        const sz = Math.sign(cz)
        return (
          <group key={idx} position={[cx, 0, cz]}>
            <mesh position={[0, 4.9, 0]} material={materials.navyMatte} castShadow receiveShadow>
              <boxGeometry args={[1.35, 8.2, 1.35]} />
            </mesh>
            <mesh
              position={[sx * 0.26, 4.9, sz * 0.26]}
              material={materials.whiteCeramic}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[1.05, 7.2, 1.05]} />
            </mesh>
            <mesh
              position={[-sx * 0.62, 4.9, -sz * 0.62]}
              material={materials.blueFacade}
              castShadow
            >
              <boxGeometry args={[0.24, 7.9, 0.24]} />
            </mesh>
            <mesh position={[sx * 0.72, 4.9, 0]} material={materials.lightGreenEmissive}>
              <boxGeometry args={[0.08, 5.6, 0.14]} />
            </mesh>
          </group>
        )
      })}

      {/* Cantilevered horizontal crown ring (open sky atrium) */}
      <group position={[0, 9.25, 0]}>
        <mesh position={[0, 0, 4.35]} material={materials.navyStructural} castShadow receiveShadow>
          <boxGeometry args={[10.8, 0.78, 1.55]} />
        </mesh>
        <mesh position={[0, 0, -4.35]} material={materials.navyStructural} castShadow receiveShadow>
          <boxGeometry args={[10.8, 0.78, 1.55]} />
        </mesh>
        <mesh position={[4.35, 0, 0]} material={materials.navyStructural} castShadow receiveShadow>
          <boxGeometry args={[1.55, 0.78, 7.2]} />
        </mesh>
        <mesh position={[-4.35, 0, 0]} material={materials.navyStructural} castShadow receiveShadow>
          <boxGeometry args={[1.55, 0.78, 7.2]} />
        </mesh>

        <mesh position={[0, 0.52, 4.45]} material={materials.whiteCeramic} castShadow>
          <boxGeometry args={[11.4, 0.26, 1.75]} />
        </mesh>
        <mesh position={[0, 0.52, -4.45]} material={materials.whiteCeramic} castShadow>
          <boxGeometry args={[11.4, 0.26, 1.75]} />
        </mesh>
        <mesh position={[4.45, 0.52, 0]} material={materials.whiteCeramic} castShadow>
          <boxGeometry args={[1.75, 0.26, 7.3]} />
        </mesh>
        <mesh position={[-4.45, 0.52, 0]} material={materials.whiteCeramic} castShadow>
          <boxGeometry args={[1.75, 0.26, 7.3]} />
        </mesh>

        <mesh position={[0, -0.4, 3.62]} material={materials.lightGreenStrip}>
          <boxGeometry args={[7.4, 0.08, 0.14]} />
        </mesh>
        <mesh position={[0, -0.4, -3.62]} material={materials.lightGreenStrip}>
          <boxGeometry args={[7.4, 0.08, 0.14]} />
        </mesh>
        <mesh position={[3.62, -0.4, 0]} material={materials.lightGreenStrip}>
          <boxGeometry args={[0.14, 0.08, 7.4]} />
        </mesh>
        <mesh position={[-3.62, -0.4, 0]} material={materials.lightGreenStrip}>
          <boxGeometry args={[0.14, 0.08, 7.4]} />
        </mesh>

        {[-2.1, -0.7, 0.7, 2.1].map((x) => (
          <mesh key={x} position={[x, 0.22, 0]} material={materials.blueFacade} castShadow>
            <boxGeometry args={[0.22, 0.36, 7.6]} />
          </mesh>
        ))}
      </group>

      {/* Centerpiece 3×3×3 restructuring Rubik's-style cube (completely exposed!) */}
      <RestructuringRubiksCube materials={materials} />

      {/* Orbiting satellite cube accents circling the upper atrium */}
      <group ref={orbitRingRef} position={[0, 9.9, 0]}>
        {[0, 1, 2, 3].map((idx) => {
          const angle = (idx * Math.PI) / 2 + Math.PI / 4
          return (
            <group
              key={idx}
              position={[Math.cos(angle) * 6.9, idx % 2 === 0 ? 0.45 : 0.9, Math.sin(angle) * 6.9]}
            >
              <mesh
                rotation={[Math.PI / 6, angle, Math.PI / 4]}
                material={idx % 2 === 0 ? materials.lightGreenEmissive : materials.whiteCeramic}
                castShadow
              >
                <boxGeometry args={[0.42, 0.42, 0.42]} />
              </mesh>
            </group>
          )
        })}
      </group>

      {/* Crisp headquarters signage plaques */}
      <BrandSignPlaque
        materials={materials}
        title={title}
        eyebrow={eyebrow}
        direction={direction}
        theme="navy"
        position={[0, 9.25, 5.42]}
        width={4.6}
        height={1.32}
      />
      <BrandLogoPlaque3D
        materials={materials}
        src="/brand/logo-on-dark.png"
        theme="navy"
        position={[0, 7.55, 5.42]}
        width={4.2}
        height={1.45}
      />
      <BrandSignPlaque
        materials={materials}
        title={title}
        eyebrow={eyebrow}
        direction={direction}
        theme="navy"
        position={[0, 9.25, -5.42]}
        rotation={[0, Math.PI, 0]}
        width={4.6}
        height={1.32}
      />
      <BrandLogoPlaque3D
        materials={materials}
        src="/brand/logo-on-dark.png"
        theme="navy"
        position={[0, 7.55, -5.42]}
        rotation={[0, Math.PI, 0]}
        width={4.2}
        height={1.45}
      />
    </group>
  )
}
