import { useFrame } from '@react-three/fiber'
import { useRef, type ReactNode } from 'react'
import type { Group, MeshStandardMaterial } from 'three'
import type { Direction } from '../../i18n/types'
import type { EnclosurePlacement } from '../constants'
import type { BrandMaterialSet } from '../utils/materials'
import { BrandSignPlaque } from './BrandSignPlaque'

interface GlassEnclosureProps {
  readonly placement: EnclosurePlacement
  readonly materials: BrandMaterialSet
  readonly eyebrow: string
  readonly title: string
  readonly direction: Direction
  readonly theme?: 'navy' | 'mint' | 'white'
  readonly floorMaterial?: MeshStandardMaterial
  readonly children: ReactNode
}

/**
 * Architectural Minecraft-inspired glass display box.
 * Features a stepped plinth, crisp corner pillars, roof canopy, transparent
 * glass walls, and a localized signage plaque facing the visitor walkway.
 */
export function GlassEnclosure({
  placement,
  materials,
  eyebrow,
  title,
  direction,
  theme = 'navy',
  floorMaterial,
  children,
}: GlassEnclosureProps) {
  const [cx, cy, cz] = placement.center
  const [sx, sy, sz] = placement.size
  const halfX = sx / 2
  const halfZ = sz / 2
  const wallH = sy - 0.55
  const pillar = 0.28
  const geo = materials.boxGeo

  const signX = placement.facing === 'east' ? halfX + 0.24 : -(halfX + 0.24)
  const signRotY = placement.facing === 'east' ? Math.PI / 2 : -Math.PI / 2

  return (
    <group name={`enclosure-${placement.id}`} position={[cx, cy, cz]}>
      {/* Stepped Foundation Plinth */}
      <mesh
        geometry={geo}
        material={materials.navyMatte}
        position={[0, 0.12, 0]}
        scale={[sx + 0.55, 0.24, sz + 0.55]}
        receiveShadow
        castShadow
      />
      <mesh
        geometry={geo}
        material={floorMaterial ?? materials.whiteCeramic}
        position={[0, 0.28, 0]}
        scale={[sx, 0.1, sz]}
        receiveShadow
      />

      {/* 4 Corner Steel Pillars */}
      {[
        [-halfX, -halfZ],
        [halfX, -halfZ],
        [-halfX, halfZ],
        [halfX, halfZ],
      ].map(([px, pz], i) => (
        <mesh
          key={i}
          geometry={geo}
          material={materials.navyStructural}
          position={[px, 0.28 + wallH / 2, pz]}
          scale={[pillar, wallH, pillar]}
          castShadow
        />
      ))}

      {/* Upper Roof Frame & Canopy Rim */}
      <mesh
        geometry={geo}
        material={materials.navyStructural}
        position={[0, 0.28 + wallH + 0.14, 0]}
        scale={[sx + 0.35, 0.28, sz + 0.35]}
        castShadow
      />
      {/* Brand Light Green Roof Accent Trim */}
      <mesh
        geometry={geo}
        material={materials.lightGreenStrip}
        position={[0, 0.28 + wallH - 0.02, 0]}
        scale={[sx + 0.1, 0.06, sz + 0.1]}
      />

      {/* 4 Transparent Glass Display Walls (lightweight single-pass transparency) */}
      <mesh
        geometry={geo}
        material={materials.glassEnclosure}
        position={[0, 0.28 + wallH / 2, halfZ]}
        scale={[sx - pillar, wallH - 0.08, 0.05]}
      />
      <mesh
        geometry={geo}
        material={materials.glassEnclosure}
        position={[0, 0.28 + wallH / 2, -halfZ]}
        scale={[sx - pillar, wallH - 0.08, 0.05]}
      />
      <mesh
        geometry={geo}
        material={materials.glassEnclosure}
        position={[halfX, 0.28 + wallH / 2, 0]}
        scale={[0.05, wallH - 0.08, sz - pillar]}
      />
      <mesh
        geometry={geo}
        material={materials.glassEnclosure}
        position={[-halfX, 0.28 + wallH / 2, 0]}
        scale={[0.05, wallH - 0.08, sz - pillar]}
      />

      {/* Exterior Bilingual Section Plaque */}
      <BrandSignPlaque
        materials={materials}
        title={title}
        eyebrow={eyebrow}
        direction={direction}
        theme={theme}
        position={[signX, 0.28 + wallH + 0.72, 0]}
        rotation={[0, signRotY, 0]}
        width={3.6}
        height={1.06}
      />

      {/* Interior Diorama Content positioned on top of the interior floor (y = 0.33) */}
      <group position={[0, 0.33, 0]}>{children}</group>
    </group>
  )
}

interface VoxelWorkerProps {
  readonly seated?: boolean
  readonly materials: BrandMaterialSet
  readonly position: [number, number, number]
  readonly rotationY?: number
  readonly shirtMaterial: MeshStandardMaterial
  readonly pantsMaterial?: MeshStandardMaterial
  readonly skinMaterial?: MeshStandardMaterial
  readonly animate?: 'talk' | 'work' | 'type' | 'idle'
  readonly phase?: number
}

/**
 * Stylized Minecraft-inspired block character (~1.75m tall) with subtle
 * low-cost limb/head animation so glass dioramas feel alive.
 */
export function VoxelWorker({
  materials,
  position,
  rotationY = 0,
  shirtMaterial,
  pantsMaterial,
  skinMaterial,
  animate = 'idle',
  phase = 0,
  seated = false,
}: VoxelWorkerProps) {
  const headRef = useRef<Group>(null)
  const leftArmRef = useRef<Group>(null)
  const rightArmRef = useRef<Group>(null)

  useFrame((state) => {
    const t = state.clock.elapsedTime + phase
    if (animate === 'talk') {
      if (headRef.current) headRef.current.rotation.y = Math.sin(t * 1.6) * 0.22
      if (rightArmRef.current) rightArmRef.current.rotation.x = -0.55 + Math.sin(t * 3.2) * 0.28
      if (leftArmRef.current) leftArmRef.current.rotation.x = -0.25 + Math.cos(t * 2.4) * 0.14
    } else if (animate === 'work') {
      if (headRef.current) headRef.current.rotation.x = 0.18 + Math.sin(t * 1.2) * 0.08
      if (rightArmRef.current) rightArmRef.current.rotation.x = -0.85 + Math.sin(t * 3.8) * 0.38
      if (leftArmRef.current) leftArmRef.current.rotation.x = -0.6 + Math.cos(t * 3.8) * 0.18
    } else if (animate === 'type') {
      if (headRef.current) headRef.current.rotation.x = 0.14
      if (rightArmRef.current) rightArmRef.current.rotation.x = -0.95 + Math.sin(t * 6.5) * 0.1
      if (leftArmRef.current) leftArmRef.current.rotation.x = -0.95 + Math.cos(t * 6.5) * 0.1
    }
  })

  const geo = materials.boxGeo
  const pants = pantsMaterial ?? materials.darkCharcoal
  const skin = skinMaterial ?? materials.skinToneA

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {seated ? (
        [-0.12, 0.12].map((x) => (
          <group key={x}>
            <mesh geometry={geo} material={pants} position={[x, 0.57, 0.17]} scale={[0.2, 0.18, 0.5]} />
            <mesh geometry={geo} material={pants} position={[x, 0.25, 0.36]} scale={[0.2, 0.5, 0.18]} />
          </group>
        ))
      ) : (
        <>
      {/* Legs */}
      <mesh geometry={geo} material={pants} position={[-0.12, 0.32, 0]} scale={[0.2, 0.64, 0.22]} castShadow />
      <mesh geometry={geo} material={pants} position={[0.12, 0.32, 0]} scale={[0.2, 0.64, 0.22]} castShadow />
        </>
      )}

      <group position={[0, seated ? -0.14 : 0, 0]}>
      {/* Torso */}
      <mesh geometry={geo} material={shirtMaterial} position={[0, 0.94, 0]} scale={[0.46, 0.6, 0.26]} castShadow />

      {/* Left Arm */}
      <group ref={leftArmRef} position={[-0.33, 1.16, 0]}>
        <mesh geometry={geo} material={shirtMaterial} position={[0, -0.18, 0]} scale={[0.18, 0.44, 0.2]} />
        <mesh geometry={geo} material={skin} position={[0, -0.44, 0]} scale={[0.16, 0.14, 0.18]} />
      </group>

      {/* Right Arm */}
      <group ref={rightArmRef} position={[0.33, 1.16, 0]}>
        <mesh geometry={geo} material={shirtMaterial} position={[0, -0.18, 0]} scale={[0.18, 0.44, 0.2]} />
        <mesh geometry={geo} material={skin} position={[0, -0.44, 0]} scale={[0.16, 0.14, 0.18]} />
      </group>

      {/* Head + Hair */}
      <group ref={headRef} position={[0, 1.44, 0]}>
        <mesh geometry={geo} material={skin} scale={[0.38, 0.38, 0.38]} castShadow />
        <mesh geometry={geo} material={materials.darkCharcoal} position={[0, 0.17, -0.02]} scale={[0.4, 0.1, 0.4]} />
      </group>
      </group>
    </group>
  )
}

interface VoxelWorkstationProps {
  readonly materials: BrandMaterialSet
  readonly position: [number, number, number]
  readonly rotationY?: number
}

export function VoxelWorkstation({
  materials,
  position,
  rotationY = 0,
}: VoxelWorkstationProps) {
  const geo = materials.boxGeo
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Desk Top */}
      <mesh geometry={geo} material={materials.woodWarm} position={[0, 0.74, 0]} scale={[1.45, 0.08, 0.76]} castShadow />
      {/* Desk Legs */}
      <mesh geometry={geo} material={materials.navyStructural} position={[-0.64, 0.36, 0]} scale={[0.08, 0.72, 0.68]} />
      <mesh geometry={geo} material={materials.navyStructural} position={[0.64, 0.36, 0]} scale={[0.08, 0.72, 0.68]} />
      {/* Monitor Stand + Screen */}
      <mesh geometry={geo} material={materials.darkCharcoal} position={[0, 0.88, -0.18]} scale={[0.1, 0.2, 0.1]} />
      <mesh geometry={geo} material={materials.darkCharcoal} position={[0, 1.08, -0.2]} scale={[0.78, 0.46, 0.06]} />
      <mesh geometry={geo} material={materials.screenGlow} position={[0, 1.08, -0.16]} scale={[0.7, 0.38, 0.02]} />
      {/* Chair */}
      <mesh geometry={geo} material={materials.blueFacade} position={[0, 0.44, 0.56]} scale={[0.46, 0.08, 0.44]} />
      <mesh geometry={geo} material={materials.blueFacade} position={[0, 0.72, 0.76]} scale={[0.46, 0.52, 0.08]} />
      <mesh geometry={geo} material={materials.darkCharcoal} position={[0, 0.22, 0.56]} scale={[0.1, 0.4, 0.1]} />
    </group>
  )
}
