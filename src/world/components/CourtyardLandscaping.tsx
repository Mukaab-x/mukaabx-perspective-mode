import { GateLion } from './GateLion'
import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { Object3D, type Group, type InstancedMesh } from 'three'
import type { Direction } from '../../i18n/types'
import {
  COURTYARD_ELEVATIONS,
  VOXEL_TREE_POSITIONS,
  WORLD_POSITIONS,
} from '../constants'
import type { BrandMaterialSet } from '../utils/materials'
import { BrandLogoPlaque3D } from './BrandLogoPlaque3D'
import { BrandSignPlaque } from './BrandSignPlaque'

interface CourtyardLandscapingProps {
  readonly materials: BrandMaterialSet
  readonly direction: Direction
  readonly arrivalEyebrow: string
  readonly arrivalTitle: string
  readonly northEyebrow: string
  readonly northTitle: string
}

export function CourtyardLandscaping({
  materials,
  direction,
  northEyebrow,
  northTitle,
}: CourtyardLandscapingProps) {
  const motesRef = useRef<InstancedMesh>(null)
  const gateCubeRef = useRef<Group>(null)
  const beaconRef = useRef<Group>(null)

  const benchPositions: Array<{ pos: [number, number, number]; rotY: number }> = useMemo(
    () => [
      { pos: [-7.2, COURTYARD_ELEVATIONS.plaza, 6.2], rotY: Math.PI / 4 },
      { pos: [7.2, COURTYARD_ELEVATIONS.plaza, 6.2], rotY: -Math.PI / 4 },
      { pos: [-7.2, COURTYARD_ELEVATIONS.plaza, -6.2], rotY: -Math.PI / 4 },
      { pos: [7.2, COURTYARD_ELEVATIONS.plaza, -6.2], rotY: Math.PI / 4 },
    ],
    [],
  )

  const moteSeeds = useMemo(() => {
    const items: Array<{ x: number; y: number; z: number; s: number; speed: number; phase: number }> = []
    let seed = 4201
    const rand = () => {
      seed = (seed * 16807) % 2147483647
      return (seed - 1) / 2147483646
    }
    for (let i = 0; i < 36; i++) {
      items.push({
        x: (rand() - 0.5) * 52,
        y: 2.8 + rand() * 11.5,
        z: (rand() - 0.5) * 50,
        s: 0.12 + rand() * 0.16,
        speed: 0.35 + rand() * 0.45,
        phase: rand() * Math.PI * 2,
      })
    }
    return items
  }, [])

  const dummy = useMemo(() => new Object3D(), [])

  useLayoutEffect(() => {
    if (!motesRef.current) return
    moteSeeds.forEach((m, i) => {
      dummy.position.set(m.x, m.y, m.z)
      dummy.rotation.set(m.phase, m.phase * 0.7, 0)
      dummy.scale.setScalar(m.s)
      dummy.updateMatrix()
      motesRef.current!.setMatrixAt(i, dummy.matrix)
    })
    motesRef.current.instanceMatrix.needsUpdate = true
  }, [moteSeeds, dummy])

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const t = state.clock.elapsedTime

    if (gateCubeRef.current) {
      gateCubeRef.current.rotation.y += delta * 0.38
      gateCubeRef.current.rotation.x = Math.sin(t * 0.6) * 0.18
    }

    if (beaconRef.current) {
      beaconRef.current.rotation.y -= delta * 0.32
      beaconRef.current.position.y = 7.6 + Math.sin(t * 0.95) * 0.25
    }

    if (motesRef.current) {
      moteSeeds.forEach((m, i) => {
        const y = m.y + Math.sin(t * m.speed + m.phase) * 0.65
        dummy.position.set(m.x, y, m.z)
        dummy.rotation.set(t * 0.2 + m.phase, t * 0.35 + m.phase, 0)
        dummy.scale.setScalar(m.s)
        dummy.updateMatrix()
        motesRef.current!.setMatrixAt(i, dummy.matrix)
      })
      motesRef.current.instanceMatrix.needsUpdate = true
    }
  })

  const geo = materials.boxGeo

  return (
    <group name="courtyard-landscaping">
      {/* === SOUTH ARRIVAL OPEN-CUBE GATEWAY === */}
      <group name="arrival-gateway" position={[...WORLD_POSITIONS.arrivalGate]}>
        <mesh geometry={geo} position={[-4.4, 2.8, 0]} scale={[1.15, 5.6, 1.3]} material={materials.navyMatte} castShadow receiveShadow />
        <mesh geometry={geo} position={[4.4, 2.8, 0]} scale={[1.15, 5.6, 1.3]} material={materials.navyMatte} castShadow receiveShadow />
        <mesh geometry={geo} position={[0, 5.55, 0]} scale={[10.8, 0.72, 1.55]} material={materials.whiteCeramic} castShadow />
        <mesh geometry={geo} position={[0, 5.14, 0]} scale={[7.8, 0.09, 0.22]} material={materials.lightGreenStrip} />
        <group ref={gateCubeRef} position={[0, 6.85, 0]}>
          <mesh geometry={geo} scale={[0.92, 0.92, 0.92]} material={materials.navyStructural} castShadow />
          <mesh geometry={geo} scale={[0.58, 0.58, 0.58]} rotation={[Math.PI / 4, Math.PI / 4, 0]} material={materials.lightGreenEmissive} />
        </group>
        <BrandLogoPlaque3D
          materials={materials}
          src="/brand/logo-color.png"
          theme="white"
          position={[0, 5.62, 0.96]}
          width={5.6}
          height={1.85}
        />
        <BrandLogoPlaque3D
          materials={materials}
          src="/brand/logo-color.png"
          theme="white"
          position={[0, 5.62, -0.96]}
          rotation={[0, Math.PI, 0]}
          width={5.6}
          height={1.85}
        />
      </group>

      {/* Small corner clusters: shrub, rock and a low lamp */}
      {[[-26.5, -26], [-26.5, 26], [26.5, -26], [26.5, 26]].map(([x, z]) => (
        <group key={`${x}:${z}`} position={[x - Math.sign(x) * 2.2, 0, z]}>
          <mesh geometry={geo} position={[0, 0.25, 0]} scale={[0.9, 0.5, 0.9]} material={materials.navyStructural} />
          <mesh geometry={geo} position={[0, 0.75, 0]} scale={[0.7, 0.55, 0.7]} material={materials.foliageDark} />
          <mesh geometry={geo} position={[0, 1.15, 0]} scale={[0.4, 0.3, 0.4]} material={materials.foliageLight} />
          <mesh geometry={geo} position={[0, 0.17, -Math.sign(z) * 0.9]} scale={[0.5, 0.34, 0.45]} material={materials.rockSlate} />
          <mesh geometry={geo} position={[-Math.sign(x) * 1.1, 0.45, 0]} scale={[0.16, 0.9, 0.16]} material={materials.navyStructural} />
          <mesh geometry={geo} position={[-Math.sign(x) * 1.1, 1.02, 0]} scale={[0.26, 0.26, 0.26]} material={materials.lightGreenEmissive} />
        </group>
      ))}

      {/* === NORTH VISTA BEACON MONOLITH === */}
      <group name="north-beacon-monolith" position={[...WORLD_POSITIONS.northBeacon]}>
        <mesh geometry={geo} position={[-2.1, 3.1, 0]} scale={[0.95, 6.2, 1.1]} material={materials.navyMatte} castShadow />
        <mesh geometry={geo} position={[2.1, 3.1, 0]} scale={[0.95, 6.2, 1.1]} material={materials.navyMatte} castShadow />
        <mesh geometry={geo} position={[0, 6.1, 0]} scale={[5.8, 0.65, 1.35]} material={materials.blueFacade} castShadow />
        <mesh geometry={geo} position={[0, 2.9, 0]} scale={[3.1, 5.2, 0.14]} material={materials.blueGlass} />
        <mesh geometry={geo} position={[0, 3.2, -0.35]} scale={[0.16, 4.9, 0.12]} material={materials.lightGreenEmissive} />
        <group ref={beaconRef} position={[0, 7.6, 0]}>
          <mesh geometry={geo} scale={[0.95, 0.95, 0.95]} rotation={[Math.PI / 4, 0, Math.PI / 4]} material={materials.whiteCeramic} castShadow />
          <mesh geometry={geo} scale={[0.55, 0.55, 0.55]} material={materials.lightGreenEmissive} />
        </group>
        {/* Welcome details: logo, envelope, lanterns, planters and a path */}
        <BrandLogoPlaque3D materials={materials} src="/brand/logo-on-dark.png" theme="navy" position={[0, 4.75, 0.25]} width={3.15} height={1.6} />
        <GateLion />
        <group position={[0, 2.95, 0.35]}>
          <mesh geometry={geo} scale={[1.7, 1.05, 0.12]} material={materials.whiteCeramic} />
          {[-1, 1].map((side) => (
            <mesh key={side} geometry={geo} position={[side * 0.4, 0.18, 0.08]} rotation={[0, 0, side * 0.57]} scale={[0.98, 0.08, 0.04]} material={materials.lightGreenEmissive} />
          ))}
        </group>
        {[-1, 1].map((side) => (
          <group key={side}>
            <mesh geometry={geo} position={[side * 2.1, 4.2, 0.65]} scale={[0.34, 0.5, 0.2]} material={materials.whiteEmissive} />
            <mesh geometry={geo} position={[side * 2.1, 2.3, 0.58]} scale={[0.12, 2.6, 0.06]} material={materials.lightGreenEmissive} />
            <mesh geometry={geo} position={[side * 3.3, 0.3, 0.4]} scale={[1, 0.6, 1]} material={materials.whiteCeramic} />
            <mesh geometry={geo} position={[side * 3.3, 0.9, 0.4]} scale={[0.8, 0.65, 0.8]} material={materials.foliageDark} />
            <mesh geometry={geo} position={[side * 3.3, 1.4, 0.4]} scale={[0.45, 0.4, 0.45]} material={materials.foliageLight} />
          </group>
        ))}
        {[1.3, 2.3].map((z) => (
          <mesh key={z} geometry={geo} position={[0, 0.03, z]} scale={[2.4, 0.04, 0.7]} material={materials.mintDeck} />
        ))}
        <BrandSignPlaque
          materials={materials}
          title={northTitle}
          eyebrow={northEyebrow}
          direction={direction}
          theme="navy"
          position={[0, 1.4, 0.8]}
          width={3.4}
          height={1.0}
        />
      </group>

      {/* === MINECRAFT-INSPIRED CUBIC TREES, PLANTERS & ROCKS === */}
      {VOXEL_TREE_POSITIONS.map(([x, y, z], idx) => (
        <group key={idx} position={[x, y, z]}>
          {/* Voxel stone/navy planter curb */}
          <mesh geometry={geo} position={[0, 0.24, 0]} scale={[1.95, 0.48, 1.95]} material={materials.navyStructural} castShadow receiveShadow />
          <mesh geometry={geo} position={[0, 0.5, 0]} scale={[1.65, 0.08, 1.65]} material={materials.mintDeck} />

          {/* Cubic Trunk */}
          <mesh geometry={geo} position={[0, 1.35, 0]} scale={[0.48, 1.75, 0.48]} material={materials.trunkBrown} castShadow />

          {/* Layered Cubic Canopy */}
          <mesh
            geometry={geo}
            position={[0, 2.55, 0]}
            scale={[1.85, 0.9, 1.85]}
            material={idx % 2 === 0 ? materials.foliageDark : materials.foliageLight}
            castShadow
          />
          <mesh
            geometry={geo}
            position={[0, 3.25, 0]}
            scale={[1.25, 0.75, 1.25]}
            material={idx % 2 === 0 ? materials.foliageLight : materials.foliageDark}
            castShadow
          />
          <mesh
            geometry={geo}
            position={[0, 3.8, 0]}
            scale={[0.68, 0.45, 0.68]}
            material={materials.foliageLight}
          />

          {/* Cubic decorative garden rock */}
          <mesh geometry={geo} position={[0.62, 0.66, 0.56]} scale={[0.38, 0.28, 0.34]} material={materials.rockSlate} />
        </group>
      ))}

      {/* === ARCHITECTURAL SEATING === */}
      {benchPositions.map(({ pos, rotY }, idx) => (
        <group key={idx} position={pos} rotation={[0, rotY, 0]}>
          <mesh geometry={geo} position={[0, 0.22, 0]} scale={[2.1, 0.44, 0.68]} material={materials.navyStructural} castShadow receiveShadow />
          <mesh geometry={geo} position={[0, 0.48, 0]} scale={[2.35, 0.12, 0.86]} material={materials.whiteCeramic} castShadow receiveShadow />
        </group>
      ))}

      {/* Subtle floating cubic atmospheric motes */}
      <instancedMesh
        ref={motesRef}
        args={[undefined, undefined, moteSeeds.length]}
        material={materials.whiteEmissive}
      >
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
    </group>
  )
}
