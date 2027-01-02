import { RoomLife } from './RoomLife'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import type { Direction, ServiceLabel } from '../../i18n/types'
import { ENCLOSURE_PLACEMENTS, type ServiceId } from '../constants'
import type { BrandMaterialSet } from '../utils/materials'
import { GlassEnclosure, VoxelWorker, VoxelWorkstation } from './VoxelProps'

interface ServicesPavilionsProps {
  readonly materials: BrandMaterialSet
  readonly labels: Record<ServiceId, ServiceLabel>
  readonly direction: Direction
}

export function ServicesPavilions({
  materials,
  labels,
  direction,
}: ServicesPavilionsProps) {
  return (
    <group name="services-glass-enclosures">
      <RoomLife materials={materials} />
      <ConsultingEnclosure
        materials={materials}
        label={labels.consulting}
        direction={direction}
      />
      <AccountingEnclosure
        materials={materials}
        label={labels.accounting}
        direction={direction}
      />
      <ErpEnclosure
        materials={materials}
        label={labels.erp}
        direction={direction}
      />
      <PlatformsEnclosure
        materials={materials}
        label={labels.platforms}
        direction={direction}
      />
    </group>
  )
}

interface EnclosureSceneProps {
  readonly materials: BrandMaterialSet
  readonly label: ServiceLabel
  readonly direction: Direction
}

/**
 * 01 — Management Consulting:
 * Consultants & team members around a large workflow planning table
 * with process diagrams, stacked documents, and a wall workflow board.
 */
function ConsultingEnclosure({ materials, label, direction }: EnclosureSceneProps) {
  const geo = materials.boxGeo
  return (
    <GlassEnclosure
      placement={ENCLOSURE_PLACEMENTS.consulting}
      materials={materials}
      eyebrow={label.eyebrow}
      title={label.title}
      direction={direction}
      theme="navy"
      floorMaterial={materials.fogStone}
    >
      {/* Large central workflow planning table */}
      <mesh geometry={geo} material={materials.woodWarm} position={[0, 0.78, 0]} scale={[3.4, 0.1, 1.8]} castShadow />
      <mesh geometry={geo} material={materials.navyStructural} position={[-1.4, 0.39, -0.7]} scale={[0.14, 0.78, 0.14]} />
      <mesh geometry={geo} material={materials.navyStructural} position={[1.4, 0.39, -0.7]} scale={[0.14, 0.78, 0.14]} />
      <mesh geometry={geo} material={materials.navyStructural} position={[-1.4, 0.39, 0.7]} scale={[0.14, 0.78, 0.14]} />
      <mesh geometry={geo} material={materials.navyStructural} position={[1.4, 0.39, 0.7]} scale={[0.14, 0.78, 0.14]} />

      {/* Workflow blueprint & process blocks on the table */}
      <mesh geometry={geo} material={materials.paperWhite} position={[0, 0.84, 0]} scale={[2.2, 0.02, 1.1]} />
      <mesh geometry={geo} material={materials.navyStructural} position={[-0.65, 0.86, -0.15]} scale={[0.38, 0.04, 0.24]} />
      <mesh geometry={geo} material={materials.lightGreenEmissive} position={[0, 0.86, 0]} scale={[0.42, 0.04, 0.08]} />
      <mesh geometry={geo} material={materials.greenAccent} position={[0.65, 0.86, 0.15]} scale={[0.38, 0.04, 0.24]} />
      <mesh geometry={geo} material={materials.paperWhite} position={[-1.2, 0.87, 0.45]} scale={[0.32, 0.08, 0.24]} />

      {/* Back wall workflow board */}
      <mesh geometry={geo} material={materials.navyStructural} position={[-3.8, 2.2, 0]} scale={[0.14, 2.0, 4.2]} />
      <mesh geometry={geo} material={materials.whiteCeramic} position={[-3.7, 2.2, 0]} scale={[0.04, 1.7, 3.8]} />
      {/* Board process nodes */}
      <mesh geometry={geo} material={materials.blueFacade} position={[-3.66, 2.45, -1.1]} scale={[0.04, 0.45, 0.7]} />
      <mesh geometry={geo} material={materials.lightGreenStrip} position={[-3.66, 2.45, -0.3]} scale={[0.04, 0.12, 0.55]} />
      <mesh geometry={geo} material={materials.greenAccent} position={[-3.66, 2.45, 0.45]} scale={[0.04, 0.45, 0.7]} />
      <mesh geometry={geo} material={materials.navyMatte} position={[-3.66, 1.8, 0]} scale={[0.04, 0.35, 2.4]} />

      {/* 3 Consultants discussing & reviewing workflows */}
      <VoxelWorker
        materials={materials}
        position={[-1.1, 0, -1.35]}
        rotationY={0.3}
        shirtMaterial={materials.navyStructural}
        animate="talk"
        phase={0.2}
      />
      <VoxelWorker
        materials={materials}
        position={[0.85, 0, -1.35]}
        rotationY={-0.35}
        shirtMaterial={materials.blueFacade}
        skinMaterial={materials.skinToneB}
        animate="talk"
        phase={1.8}
      />
      <VoxelWorker
        materials={materials}
        position={[0.1, 0, 1.45]}
        rotationY={Math.PI}
        shirtMaterial={materials.greenAccent}
        animate="work"
        phase={0.9}
      />
    </GlassEnclosure>
  )
}

/**
 * 02 — Accounting Software:
 * Small business accounting office with financial dashboard screen,
 * organized ledgers/documents, and revenue/expense bar visualizations.
 */
function AccountingEnclosure({ materials, label, direction }: EnclosureSceneProps) {
  const geo = materials.boxGeo
  return (
    <GlassEnclosure
      placement={ENCLOSURE_PLACEMENTS.accounting}
      materials={materials}
      eyebrow={label.eyebrow}
      title={label.title}
      direction={direction}
      theme="white"
      floorMaterial={materials.whiteCeramic}
    >
      {/* Two organized accounting workstations */}
      <VoxelWorkstation materials={materials} position={[-1.5, 0, -1.3]} rotationY={Math.PI / 2} />
      <VoxelWorkstation materials={materials} position={[-1.5, 0, 1.3]} rotationY={Math.PI / 2} />

      {/* Accounting employees */}
      <VoxelWorker
        materials={materials}
        seated
        position={[-0.94, 0, -1.3]}
        rotationY={-Math.PI / 2}
        shirtMaterial={materials.blueFacade}
        animate="type"
        phase={0.4}
      />
      <VoxelWorker
        materials={materials}
        seated
        position={[-0.94, 0, 1.3]}
        rotationY={-Math.PI / 2}
        shirtMaterial={materials.navyStructural}
        skinMaterial={materials.skinToneB}
        animate="type"
        phase={1.4}
      />

      {/* Financial Overview Wall Display (Revenue vs Expenses Bar Chart) */}
      <mesh geometry={geo} material={materials.navyMatte} position={[-3.6, 2.2, 0]} scale={[0.16, 2.2, 4.4]} />
      <mesh geometry={geo} material={materials.mintDeck} position={[-3.48, 2.2, 0]} scale={[0.04, 1.85, 4.0]} />
      {/* Voxel Revenue & Expense bars */}
      <mesh geometry={geo} material={materials.greenAccent} position={[-3.42, 1.9, -1.2]} scale={[0.08, 0.9, 0.36]} />
      <mesh geometry={geo} material={materials.blueFacade} position={[-3.42, 1.75, -0.6]} scale={[0.08, 0.6, 0.36]} />
      <mesh geometry={geo} material={materials.lightGreenEmissive} position={[-3.42, 2.15, 0]} scale={[0.08, 1.4, 0.36]} />
      <mesh geometry={geo} material={materials.blueFacade} position={[-3.42, 1.8, 0.6]} scale={[0.08, 0.7, 0.36]} />
      <mesh geometry={geo} material={materials.greenAccent} position={[-3.42, 2.05, 1.2]} scale={[0.08, 1.2, 0.36]} />

      {/* Organized ledger shelf & document stacks */}
      <mesh geometry={geo} material={materials.woodWarm} position={[1.4, 0.95, -2.1]} scale={[1.8, 1.9, 0.55]} castShadow />
      <mesh geometry={geo} material={materials.paperWhite} position={[1.0, 1.35, -1.9]} scale={[0.35, 0.4, 0.32]} />
      <mesh geometry={geo} material={materials.navyStructural} position={[1.45, 1.35, -1.9]} scale={[0.25, 0.42, 0.32]} />
      <mesh geometry={geo} material={materials.greenAccent} position={[1.8, 1.35, -1.9]} scale={[0.25, 0.42, 0.32]} />
    </GlassEnclosure>
  )
}

/**
 * 03 — ERP Systems:
 * Visually interconnected department pods (Sales, Inventory, Accounting, Orders)
 * linked by glowing elevated data bridges into one central sync cube.
 */
function ErpEnclosure({ materials, label, direction }: EnclosureSceneProps) {
  const hubRef = useRef<Group>(null)
  const geo = materials.boxGeo

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05)
    if (hubRef.current) {
      hubRef.current.rotation.y += dt * 0.55
    }
  })

  const pods: ReadonlyArray<{ pos: [number, number, number]; mat: typeof materials.navyStructural }> = [
    { pos: [-2.1, 0, -1.8], mat: materials.navyStructural }, // Sales
    { pos: [2.1, 0, -1.8], mat: materials.greenAccent },     // Inventory
    { pos: [-2.1, 0, 1.8], mat: materials.blueFacade },      // Accounting
    { pos: [2.1, 0, 1.8], mat: materials.navyMatte },        // Order Mgmt
  ]

  return (
    <GlassEnclosure
      placement={ENCLOSURE_PLACEMENTS.erp}
      materials={materials}
      eyebrow={label.eyebrow}
      title={label.title}
      direction={direction}
      theme="navy"
      floorMaterial={materials.fogStone}
    >
      {/* Central ERP Data Sync Pedestal */}
      <mesh geometry={geo} material={materials.navyStructural} position={[0, 0.55, 0]} scale={[1.1, 1.1, 1.1]} castShadow />
      <group ref={hubRef} position={[0, 1.75, 0]}>
        <mesh geometry={geo} material={materials.lightGreenEmissive} scale={[0.68, 0.68, 0.68]} castShadow />
        <mesh geometry={geo} material={materials.whiteCeramic} rotation={[0, Math.PI / 4, 0]} scale={[0.88, 0.22, 0.88]} />
      </group>

      {/* Elevated glowing cross-department data bridges */}
      <mesh geometry={geo} material={materials.lightGreenStrip} position={[0, 1.45, 0]} rotation={[0, 0.68, 0]} scale={[4.8, 0.08, 0.14]} />
      <mesh geometry={geo} material={materials.lightGreenStrip} position={[0, 1.45, 0]} rotation={[0, -0.68, 0]} scale={[4.8, 0.08, 0.14]} />

      {/* 4 Interconnected Department Stations */}
      {pods.map((pod, idx) => (
        <group key={idx} position={pod.pos}>
          <mesh geometry={geo} material={pod.mat} position={[0, 0.42, 0]} scale={[1.4, 0.84, 1.1]} castShadow />
          <mesh geometry={geo} material={materials.darkCharcoal} position={[0, 1.08, 0]} scale={[0.72, 0.44, 0.08]} />
          <mesh geometry={geo} material={materials.screenGlow} position={[0, 1.08, pod.pos[2] > 0 ? -0.05 : 0.05]} scale={[0.64, 0.36, 0.02]} />
          {/* Vertical riser connecting pod to overhead ERP bus */}
          <mesh geometry={geo} material={materials.lightGreenEmissive} position={[0, 1.38, 0]} scale={[0.1, 0.5, 0.1]} />
        </group>
      ))}

      {/* Operators at two stations */}
      <VoxelWorker
        materials={materials}
        position={[-2.1, 0, -0.75]}
        rotationY={Math.PI}
        shirtMaterial={materials.blueFacade}
        animate="type"
        phase={0.5}
      />
      <VoxelWorker
        materials={materials}
        position={[2.1, 0, 0.75]}
        rotationY={0}
        shirtMaterial={materials.greenAccent}
        skinMaterial={materials.skinToneB}
        animate="type"
        phase={1.9}
      />
    </GlassEnclosure>
  )
}

/**
 * 04 — Digital Platforms & Applications:
 * Software engineering & UI/UX studio with wireframe display wall,
 * dual developer workstations, and product design discussion.
 */
function PlatformsEnclosure({ materials, label, direction }: EnclosureSceneProps) {
  const geo = materials.boxGeo
  return (
    <GlassEnclosure
      placement={ENCLOSURE_PLACEMENTS.platforms}
      materials={materials}
      eyebrow={label.eyebrow}
      title={label.title}
      direction={direction}
      theme="mint"
      floorMaterial={materials.mintDeck}
    >
      {/* Developer workstations */}
      <VoxelWorkstation materials={materials} position={[-1.4, 0, -1.5]} rotationY={Math.PI / 2} />
      <VoxelWorkstation materials={materials} position={[-1.4, 0, 1.3]} rotationY={Math.PI / 2} />

      <VoxelWorker
        materials={materials}
        seated
        position={[-0.84, 0, -1.5]}
        rotationY={-Math.PI / 2}
        shirtMaterial={materials.navyStructural}
        animate="type"
        phase={0.3}
      />
      <VoxelWorker
        materials={materials}
        seated
        position={[-0.84, 0, 1.3]}
        rotationY={-Math.PI / 2}
        shirtMaterial={materials.greenAccent}
        skinMaterial={materials.skinToneB}
        animate="type"
        phase={1.6}
      />

      {/* UI/UX Wireframe & Interface Design Wall */}
      <mesh geometry={geo} material={materials.navyMatte} position={[-3.7, 2.25, 0]} scale={[0.14, 2.3, 4.8]} />
      {/* Desktop wireframe preview block */}
      <mesh geometry={geo} material={materials.whiteCeramic} position={[-3.58, 2.25, -0.85]} scale={[0.04, 1.5, 2.3]} />
      <mesh geometry={geo} material={materials.navyStructural} position={[-3.54, 2.82, -0.85]} scale={[0.03, 0.25, 2.1]} />
      <mesh geometry={geo} material={materials.lightGreenStrip} position={[-3.54, 2.25, -1.4]} scale={[0.03, 0.65, 0.7]} />
      <mesh geometry={geo} material={materials.fogStone} position={[-3.54, 2.25, -0.45]} scale={[0.03, 0.65, 1.0]} />

      {/* Mobile app wireframe block */}
      <mesh geometry={geo} material={materials.whiteCeramic} position={[-3.58, 2.25, 1.35]} scale={[0.04, 1.65, 0.95]} />
      <mesh geometry={geo} material={materials.greenAccent} position={[-3.54, 2.65, 1.35]} scale={[0.03, 0.35, 0.75]} />
      <mesh geometry={geo} material={materials.blueFacade} position={[-3.54, 2.0, 1.35]} scale={[0.03, 0.6, 0.75]} />

      {/* UI/UX Designer & Product Lead collaborating */}
      <VoxelWorker
        materials={materials}
        position={[1.4, 0, -0.55]}
        rotationY={-0.3}
        shirtMaterial={materials.blueFacade}
        animate="talk"
        phase={0.7}
      />
      <VoxelWorker
        materials={materials}
        position={[1.6, 0, 0.75]}
        rotationY={-2.8}
        shirtMaterial={materials.whiteCeramic}
        skinMaterial={materials.skinToneB}
        animate="talk"
        phase={2.1}
      />
    </GlassEnclosure>
  )
}
